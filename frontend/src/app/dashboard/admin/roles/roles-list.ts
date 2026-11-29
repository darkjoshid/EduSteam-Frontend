import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RolResponse } from '../../../core/models/rol.model';
import { RolService } from '../../../core/services/rol.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { RolFormDialog } from './rol-form-dialog';

@Component({
  selector: 'app-roles-list',
  standalone: true,
  imports: [MatButtonModule, MatChipsModule, MatIconModule, MatProgressSpinnerModule, MatTableModule, MatTooltipModule],
  templateUrl: './roles-list.html',
  styleUrl: '../usuarios/usuarios-list.css',
})
export class RolesList implements OnInit {
  private rolService = inject(RolService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);
  private confirm = inject(ConfirmService);

  cargando = signal(true);
  roles = signal<RolResponse[]>([]);
  columnas = ['nombreRol', 'descripcionRol', 'estado', 'acciones'];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.rolService.listar().subscribe({
      next: (roles) => {
        this.roles.set(roles);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  abrirFormulario(rol: RolResponse | null): void {
    const ref = this.dialog.open(RolFormDialog, { width: '480px', data: rol });
    ref.afterClosed().subscribe((request) => {
      if (!request) return;
      const operacion = rol ? this.rolService.actualizar(rol.idRol, request) : this.rolService.registrar(request);
      operacion.subscribe({
        next: () => {
          this.notification.success(rol ? 'Rol actualizado' : 'Rol registrado');
          this.cargar();
        },
      });
    });
  }

  eliminar(rol: RolResponse): void {
    this.confirm
      .pedir({
        titulo: 'Eliminar rol',
        mensaje: `¿Desea eliminar el rol "${rol.nombreRol}"? No podrá hacerlo si tiene usuarios activos.`,
        peligroso: true,
      })
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.rolService.eliminar(rol.idRol).subscribe({
          next: () => {
            this.notification.success('Rol eliminado');
            this.cargar();
          },
        });
      });
  }
}
