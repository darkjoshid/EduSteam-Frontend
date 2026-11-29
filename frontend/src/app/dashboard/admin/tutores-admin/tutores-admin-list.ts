import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin } from 'rxjs';
import { TutorResponse } from '../../../core/models/tutor.model';
import { UsuarioResponse } from '../../../core/models/usuario.model';
import { TutorService } from '../../../core/services/tutor.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { TutorFormDialog } from './tutor-form-dialog';

@Component({
  selector: 'app-tutores-admin-list',
  standalone: true,
  imports: [MatButtonModule, MatChipsModule, MatIconModule, MatProgressSpinnerModule, MatTableModule, MatTooltipModule],
  templateUrl: './tutores-admin-list.html',
  styleUrl: '../usuarios/usuarios-list.css',
})
export class TutoresAdminList implements OnInit {
  private tutorService = inject(TutorService);
  private usuarioService = inject(UsuarioService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);
  private confirm = inject(ConfirmService);

  cargando = signal(true);
  tutores = signal<TutorResponse[]>([]);
  usuarios = signal<UsuarioResponse[]>([]);
  columnas = ['nombreTutor', 'aniosExperiencia', 'calificacion', 'asignaturas', 'estado', 'acciones'];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({
      tutores: this.tutorService.listar(),
      usuarios: this.usuarioService.listar(),
    }).subscribe({
      next: ({ tutores, usuarios }) => {
        this.tutores.set(tutores);
        this.usuarios.set(usuarios.filter((u) => u.nombreRol === 'TUTOR'));
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  abrirFormulario(tutor: TutorResponse | null): void {
    const ref = this.dialog.open(TutorFormDialog, {
      width: '560px',
      data: { tutor, usuarios: this.usuarios() },
    });
    ref.afterClosed().subscribe((request) => {
      if (!request) return;
      const operacion = tutor
        ? this.tutorService.actualizar(tutor.idTutor, request)
        : this.tutorService.registrar(request);
      operacion.subscribe({
        next: () => {
          this.notification.success(tutor ? 'Tutor actualizado' : 'Tutor registrado');
          this.cargar();
        },
      });
    });
  }

  eliminar(tutor: TutorResponse): void {
    this.confirm
      .pedir({ titulo: 'Eliminar tutor', mensaje: `¿Desea eliminar a ${tutor.nombreTutor}?`, peligroso: true })
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.tutorService.eliminar(tutor.idTutor).subscribe({
          next: () => {
            this.notification.success('Tutor eliminado');
            this.cargar();
          },
        });
      });
  }
}
