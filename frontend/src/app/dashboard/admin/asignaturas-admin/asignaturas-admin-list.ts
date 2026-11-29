import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin } from 'rxjs';
import { AsignaturaResponse } from '../../../core/models/asignatura.model';
import { TutorResponse } from '../../../core/models/tutor.model';
import { AsignaturaService } from '../../../core/services/asignatura.service';
import { TutorService } from '../../../core/services/tutor.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { AsignaturaFormDialog } from './asignatura-form-dialog';

@Component({
  selector: 'app-asignaturas-admin-list',
  standalone: true,
  imports: [MatButtonModule, MatChipsModule, MatIconModule, MatProgressSpinnerModule, MatTableModule, MatTooltipModule],
  templateUrl: './asignaturas-admin-list.html',
  styleUrl: '../usuarios/usuarios-list.css',
})
export class AsignaturasAdminList implements OnInit {
  private asignaturaService = inject(AsignaturaService);
  private tutorService = inject(TutorService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);
  private confirm = inject(ConfirmService);

  cargando = signal(true);
  asignaturas = signal<AsignaturaResponse[]>([]);
  tutores = signal<TutorResponse[]>([]);
  columnas = ['nombre', 'nombreTutor', 'nivel', 'estado', 'acciones'];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({
      asignaturas: this.asignaturaService.listar(),
      tutores: this.tutorService.listar(),
    }).subscribe({
      next: ({ asignaturas, tutores }) => {
        this.asignaturas.set(asignaturas);
        this.tutores.set(tutores);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  abrirFormulario(asignatura: AsignaturaResponse | null): void {
    const ref = this.dialog.open(AsignaturaFormDialog, {
      width: '540px',
      data: { asignatura, tutores: this.tutores() },
    });
    ref.afterClosed().subscribe((request) => {
      if (!request) return;
      const operacion = asignatura
        ? this.asignaturaService.actualizar(asignatura.idAsignatura, request)
        : this.asignaturaService.registrar(request);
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
