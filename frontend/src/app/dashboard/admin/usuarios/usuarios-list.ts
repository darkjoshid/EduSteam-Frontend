import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin } from 'rxjs';
import { RolResponse } from '../../../core/models/rol.model';
import { UsuarioResponse } from '../../../core/models/usuario.model';
import { RolService } from '../../../core/services/rol.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { UsuarioFormDialog } from './usuario-form-dialog';

@Component({
  selector: 'app-usuarios-list',
  standalone: true,
  imports: [
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatTooltipModule,
  ],
  templateUrl: './usuarios-list.html',
  styleUrl: './usuarios-list.css',
})
export class UsuariosList implements OnInit {
  private usuarioService = inject(UsuarioService);
  private rolService = inject(RolService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);
  private confirm = inject(ConfirmService);

  cargando = signal(true);
  usuarios = signal<UsuarioResponse[]>([]);
  roles = signal<RolResponse[]>([]);
  columnas = ['nombre', 'nombreUsuario', 'correoElectronico', 'nombreRol', 'estado', 'acciones'];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({
      usuarios: this.usuarioService.listar(),
      roles: this.rolService.listar(),
    }).subscribe({
      next: ({ usuarios, roles }) => {
        this.usuarios.set(usuarios);
        this.roles.set(roles);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  abrirFormulario(usuario: UsuarioResponse | null): void {
    const ref = this.dialog.open(UsuarioFormDialog, {
      width: '560px',
      data: { usuario, roles: this.roles() },
    });

    ref.afterClosed().subscribe((request) => {
      if (!request) return;
      const operacion = usuario
        ? this.usuarioService.actualizar(usuario.idUsuario, request)
        : this.usuarioService.registrar(request);

      operacion.subscribe({
        next: () => {
          this.notification.success(usuario ? 'Usuario actualizado' : 'Usuario registrado');
          this.cargar();
        },
      });
    });
  }

  eliminar(usuario: UsuarioResponse): void {
    this.confirm
      .pedir({
        titulo: 'Eliminar usuario',
        mensaje: `¿Desea eliminar a ${usuario.nombre} ${usuario.apellido}? Esta acción desactiva su acceso.`,
        peligroso: true,
      })
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.usuarioService.eliminar(usuario.idUsuario).subscribe({
          next: () => {
            this.notification.success('Usuario eliminado');
            this.cargar();
          },
        });
      });
  }
}
