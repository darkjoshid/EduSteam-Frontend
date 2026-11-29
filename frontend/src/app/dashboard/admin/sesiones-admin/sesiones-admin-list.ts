import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { EstadoSesion, SesionTutoriaResponse } from '../../../core/models/sesion.model';
import { SesionService } from '../../../core/services/sesion.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';

@Component({
  selector: 'app-sesiones-admin-list',
  standalone: true,
  imports: [
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatTooltipModule,
  ],
  templateUrl: './sesiones-admin-list.html',
  styleUrls: ['../usuarios/usuarios-list.css', './sesiones-calendario.css'],
})
export class SesionesAdminList implements OnInit {
  private sesionService = inject(SesionService);
  private notification = inject(NotificationService);
  private confirm = inject(ConfirmService);

  cargando = signal(true);
  sesiones = signal<SesionTutoriaResponse[]>([]);
  columnas = ['fechaSesion', 'nombreAsignatura', 'nombreTutor', 'nombreEstudiante', 'estadoSesion', 'acciones'];
  estados: EstadoSesion[] = ['PROGRAMADA', 'CONFIRMADA', 'COMPLETADA', 'CANCELADA'];


  mesVisible = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  fechaSeleccionada = signal(this.fechaClave(new Date()));

  private fechaClave(fecha: Date): string {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  private fechaDesdeClave(clave: string): Date {
    const [anio, mes, dia] = clave.slice(0, 10).split('-').map(Number);
    return new Date(anio, mes - 1, dia);
  }

  nombreMes(): string {
    return new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric' }).format(this.mesVisible());
  }

  cambiarMes(desplazamiento: number): void {
    const actual = this.mesVisible();
    this.mesVisible.set(new Date(actual.getFullYear(), actual.getMonth() + desplazamiento, 1));
  }

  irAlMesActual(): void {
    const hoy = new Date();
    this.mesVisible.set(new Date(hoy.getFullYear(), hoy.getMonth(), 1));
    this.fechaSeleccionada.set(this.fechaClave(hoy));
  }

  diasCalendario(): Array<{ clave: string; numero: number; esMesActual: boolean; cantidad: number; tienePendientes: boolean }> {
    const mes = this.mesVisible();
    const primero = new Date(mes.getFullYear(), mes.getMonth(), 1);
    const inicio = new Date(primero);
    const desplazamiento = (primero.getDay() + 6) % 7;
    inicio.setDate(primero.getDate() - desplazamiento);
    return Array.from({ length: 42 }, (_, indice) => {
      const fecha = new Date(inicio);
      fecha.setDate(inicio.getDate() + indice);
      const clave = this.fechaClave(fecha);
      const delDia = this.sesiones().filter((sesion) => sesion.fechaSesion.slice(0, 10) === clave);
      return {
        clave,
        numero: fecha.getDate(),
        esMesActual: fecha.getMonth() === mes.getMonth(),
        cantidad: delDia.length,
        tienePendientes: delDia.some((sesion) => sesion.estadoSesion === 'PROGRAMADA' || sesion.estadoSesion === 'CONFIRMADA'),
      };
    });
  }

  seleccionarDia(clave: string): void {
    const fecha = this.fechaDesdeClave(clave);
    const mes = this.mesVisible();
    if (fecha.getMonth() !== mes.getMonth() || fecha.getFullYear() !== mes.getFullYear()) {
      this.mesVisible.set(new Date(fecha.getFullYear(), fecha.getMonth(), 1));
    }
    this.fechaSeleccionada.set(clave);
  }

  sesionesDelDia(): SesionTutoriaResponse[] {
    return this.sesiones()
      .filter((sesion) => sesion.fechaSesion.slice(0, 10) === this.fechaSeleccionada())
      .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));
  }

  fechaSeleccionadaTexto(): string {
    return new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      .format(this.fechaDesdeClave(this.fechaSeleccionada()));
  }

  totalPorEstado(estado: string): number {
    return this.sesiones().filter((sesion) => sesion.estadoSesion === estado).length;
  }

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.sesionService.listar().subscribe({
      next: (sesiones) => {
        this.sesiones.set(
          [...sesiones].sort((a, b) => b.fechaSesion.localeCompare(a.fechaSesion)),
        );
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  cambiarEstado(sesion: SesionTutoriaResponse, estado: EstadoSesion): void {
    this.sesionService.cambiarEstado(sesion.idSesion, estado).subscribe({
      next: () => {
        this.notification.success('Estado de la sesión actualizado');
        this.cargar();
      },
    });
  }

  eliminar(sesion: SesionTutoriaResponse): void {
    this.confirm
      .pedir({
        titulo: 'Eliminar sesión',
        mensaje: `¿Desea eliminar la sesión de ${sesion.nombreAsignatura} del ${sesion.fechaSesion}?`,
        peligroso: true,
      })
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.sesionService.eliminar(sesion.idSesion).subscribe({
          next: () => {
            this.notification.success('Sesión eliminada');
            this.cargar();
          },
        });
      });
  }

  colorEstado(estado: EstadoSesion): string {
    switch (estado) {
      case 'COMPLETADA':
        return 'es-chip-ok';
      case 'CANCELADA':
        return 'es-chip-off';
      default:
        return '';
    }
  }
}
