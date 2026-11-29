import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AsignaturaFormDialog } from '../../admin/asignaturas-admin/asignatura-form-dialog';
import { AsignaturaResponse } from '../../../core/models/asignatura.model';
import { AsignaturaService } from '../../../core/services/asignatura.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';

@Component({
  selector: 'app-mis-asignaturas',
  standalone: true,
  imports: [MatButtonModule, MatChipsModule, MatIconModule, MatProgressSpinnerModule, MatTableModule, MatTooltipModule],
  templateUrl: './mis-asignaturas.html',
  styleUrl: '../../admin/usuarios/usuarios-list.css',
})
export class MisAsignaturas implements OnInit {
  private asignaturaService = inject(AsignaturaService);
  private auth = inject(AuthService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);
  private confirm = inject(ConfirmService);

  cargando = signal(true);
  asignaturas = signal<AsignaturaResponse[]>([]);
  columnas = ['nombre', 'nivel', 'descripcion', 'estado', 'acciones'];

  private get idTutor(): number {
    return this.auth.usuario()?.idTutor ?? 0;
  }

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.asignaturaService.listarPorTutor(this.idTutor).subscribe({
      next: (asignaturas) => {
        this.asignaturas.set(asignaturas);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  abrirFormulario(asignatura: AsignaturaResponse | null): void {
    const ref = this.dialog.open(AsignaturaFormDialog, {
      width: '540px',
      data: { asignatura, tutores: [], idTutorFijo: this.idTutor },
    });
    ref.afterClosed().subscribe((request) => {
      if (!request) return;
      const duplicada = !asignatura && this.asignaturas().some((actual) =>
        actual.nombre.trim().toLocaleLowerCase() === request.nombre.trim().toLocaleLowerCase()
        && actual.nivel === request.nivel
      );
      if (duplicada) {
        this.notification.error('Ya tienes una asignatura con ese nombre y nivel. Selecciona la existente o modifica sus datos.');
        return;
      }
      const operacion = asignatura
        ? this.asignaturaService.actualizar(asignatura.idAsignatura, { ...request, idTutor: this.idTutor })
        : this.asignaturaService.registrar({ ...request, idTutor: this.idTutor });
      operacion.subscribe({
        next: () => {
          this.notification.success(asignatura ? 'Asignatura actualizada' : 'Asignatura registrada');
          this.cargar();
        },
      });
    });
  }

  eliminar(asignatura: AsignaturaResponse): void {
    this.confirm
      .pedir({ titulo: 'Eliminar asignatura', mensaje: `¿Desea eliminar "${asignatura.nombre}"?`, peligroso: true })
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.asignaturaService.eliminar(asignatura.idAsignatura).subscribe({
          next: () => {
            this.notification.success('Asignatura eliminada');
            this.cargar();
          },
        });
      });
  }
}
