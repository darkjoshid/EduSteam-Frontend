import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin } from 'rxjs';
import { EstudianteResponse } from '../../../core/models/estudiante.model';
import { PadreResponse } from '../../../core/models/padre.model';
import { UsuarioResponse } from '../../../core/models/usuario.model';
import { EstudianteService } from '../../../core/services/estudiante.service';
import { PadreService } from '../../../core/services/padre.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { EstudianteFormDialog } from './estudiante-form-dialog';

@Component({
  selector: 'app-estudiantes-admin-list',
  standalone: true,
  imports: [MatButtonModule, MatChipsModule, MatIconModule, MatProgressSpinnerModule, MatTableModule, MatTooltipModule],
  templateUrl: './estudiantes-admin-list.html',
  styleUrl: '../usuarios/usuarios-list.css',
})
export class EstudiantesAdminList implements OnInit {
  private estudianteService = inject(EstudianteService);
  private usuarioService = inject(UsuarioService);
  private padreService = inject(PadreService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);
  private confirm = inject(ConfirmService);

  cargando = signal(true);
  estudiantes = signal<EstudianteResponse[]>([]);
  usuarios = signal<UsuarioResponse[]>([]);
  padres = signal<PadreResponse[]>([]);
  columnas = ['nombreEstudiante', 'nivelEscolar', 'edad', 'nombrePadre', 'estado', 'acciones'];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({
      estudiantes: this.estudianteService.listar(),
      usuarios: this.usuarioService.listar(),
      padres: this.padreService.listar(),
    }).subscribe({
      next: ({ estudiantes, usuarios, padres }) => {
        this.estudiantes.set(estudiantes);
        this.usuarios.set(usuarios.filter((u) => u.nombreRol === 'ESTUDIANTE'));
        this.padres.set(padres);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  abrirFormulario(estudiante: EstudianteResponse | null): void {
    const ref = this.dialog.open(EstudianteFormDialog, {
      width: '560px',
      data: { estudiante, usuarios: this.usuarios(), padres: this.padres() },
    });
    ref.afterClosed().subscribe((request) => {
      if (!request) return;
      const operacion = estudiante
        ? this.estudianteService.actualizar(estudiante.idEstudiante, request)
        : this.estudianteService.registrar(request);
      operacion.subscribe({
        next: () => {
          this.notification.success(estudiante ? 'Estudiante actualizado' : 'Estudiante registrado');
          this.cargar();
        },
      });
    });
  }

  eliminar(estudiante: EstudianteResponse): void {
    this.confirm
      .pedir({ titulo: 'Eliminar estudiante', mensaje: `¿Desea eliminar a ${estudiante.nombreEstudiante}?`, peligroso: true })
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.estudianteService.eliminar(estudiante.idEstudiante).subscribe({
          next: () => {
            this.notification.success('Estudiante eliminado');
            this.cargar();
          },
        });
      });
  }
}
