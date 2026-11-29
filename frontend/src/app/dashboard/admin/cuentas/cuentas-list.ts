import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin } from 'rxjs';
import { CuentaResponse } from '../../../core/models/cuenta.model';
import { CuentaService } from '../../../core/services/cuenta.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { CuentaFormDialog } from './cuenta-form-dialog';
import { UsuarioResponse } from '../../../core/models/usuario.model';

@Component({
  selector: 'app-cuentas-list',
  standalone: true,
  imports: [
    DatePipe,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatTooltipModule,
  ],
  templateUrl: './cuentas-list.html',
  styleUrl: '../usuarios/usuarios-list.css',
})
export class CuentasList implements OnInit {
  private cuentaService = inject(CuentaService);
  private usuarioService = inject(UsuarioService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);
  private confirm = inject(ConfirmService);

  cargando = signal(true);
  cuentas = signal<CuentaResponse[]>([]);
  usuarios = signal<UsuarioResponse[]>([]);
  columnas = ['nombreCuenta', 'nombreUsuario', 'fechaRegistroCuenta', 'estado', 'acciones'];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({
      cuentas: this.cuentaService.listar(),
      usuarios: this.usuarioService.listar(),
    }).subscribe({
      next: ({ cuentas, usuarios }) => {
        this.cuentas.set(cuentas);
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  abrirFormulario(cuenta: CuentaResponse | null): void {
    const ref = this.dialog.open(CuentaFormDialog, {
      width: '480px',
      data: { cuenta, usuarios: this.usuarios() },
    });
    ref.afterClosed().subscribe((request) => {
      if (!request) return;
      const operacion = cuenta
        ? this.cuentaService.actualizar(cuenta.idCuenta, request)
        : this.cuentaService.registrar(request);
      operacion.subscribe({
        next: () => {
          this.notification.success(cuenta ? 'Cuenta actualizada' : 'Cuenta registrada');
          this.cargar();
        },
      });
    });
  }

  eliminar(cuenta: CuentaResponse): void {
    this.confirm
      .pedir({ titulo: 'Eliminar cuenta', mensaje: `¿Desea eliminar "${cuenta.nombreCuenta}"?`, peligroso: true })
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.cuentaService.eliminar(cuenta.idCuenta).subscribe({
          next: () => {
            this.notification.success('Cuenta eliminada');
            this.cargar();
          },
        });
      });
  }
}
