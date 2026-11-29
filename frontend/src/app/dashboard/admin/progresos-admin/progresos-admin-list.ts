import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin } from 'rxjs';
import { AsignaturaResponse } from '../../../core/models/asignatura.model';
import { EstudianteResponse } from '../../../core/models/estudiante.model';
import { ProgresoAcademicoResponse } from '../../../core/models/progreso.model';
import { AsignaturaService } from '../../../core/services/asignatura.service';
import { EstudianteService } from '../../../core/services/estudiante.service';
import { ProgresoService } from '../../../core/services/progreso.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { ProgresoFormDialog } from './progreso-form-dialog';

@Component({
  selector: 'app-progresos-admin-list',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTableModule, MatTooltipModule],
  templateUrl: './progresos-admin-list.html',
  styleUrl: '../usuarios/usuarios-list.css',
})
export class ProgresosAdminList implements OnInit {
  private progresoService = inject(ProgresoService);
  private estudianteService = inject(EstudianteService);
  private asignaturaService = inject(AsignaturaService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);
  private confirm = inject(ConfirmService);

  cargando = signal(true);
  progresos = signal<ProgresoAcademicoResponse[]>([]);
  estudiantes = signal<EstudianteResponse[]>([]);
  asignaturas = signal<AsignaturaResponse[]>([]);
  columnas = ['nombreEstudiante', 'nombreAsignatura', 'calificacion', 'notasProgreso', 'acciones'];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({
      progresos: this.progresoService.listar(),
      estudiantes: this.estudianteService.listar(),
      asignaturas: this.asignaturaService.listar(),
    }).subscribe({
      next: ({ progresos, estudiantes, asignaturas }) => {
        this.progresos.set(progresos);
        this.estudiantes.set(estudiantes);
        this.asignaturas.set(asignaturas);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  abrirFormulario(progreso: ProgresoAcademicoResponse | null): void {
    const ref = this.dialog.open(ProgresoFormDialog, {
      width: '540px',
      data: { progreso, estudiantes: this.estudiantes(), asignaturas: this.asignaturas() },
    });
    ref.afterClosed().subscribe((request) => {
      if (!request) return;
      const operacion = progreso
        ? this.progresoService.actualizar(progreso.idProgreso, request)
        : this.progresoService.registrar(request);
      operacion.subscribe({
        next: () => {
          this.notification.success(progreso ? 'Progreso actualizado' : 'Progreso registrado');
          this.cargar();
        },
      });
    });
  }

  eliminar(progreso: ProgresoAcademicoResponse): void {
    this.confirm
      .pedir({
        titulo: 'Eliminar registro de progreso',
        mensaje: `¿Desea eliminar el progreso de ${progreso.nombreEstudiante} en ${progreso.nombreAsignatura}?`,
        peligroso: true,
      })
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.progresoService.eliminar(progreso.idProgreso).subscribe({
          next: () => {
            this.notification.success('Progreso eliminado');
            this.cargar();
          },
        });
      });
  }
}
