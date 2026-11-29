import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin } from 'rxjs';
import { PadreResponse } from '../../../core/models/padre.model';
import { UsuarioResponse } from '../../../core/models/usuario.model';
import { PadreService } from '../../../core/services/padre.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { PadreFormDialog } from './padre-form-dialog';

@Component({
  selector: 'app-padres-admin-list',
  standalone: true,
  imports: [MatButtonModule, MatChipsModule, MatIconModule, MatProgressSpinnerModule, MatTableModule, MatTooltipModule],
  templateUrl: './padres-admin-list.html',
  styleUrl: '../usuarios/usuarios-list.css',
})
export class PadresAdminList implements OnInit {
  private padreService = inject(PadreService);
  private usuarioService = inject(UsuarioService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);
  private confirm = inject(ConfirmService);

  cargando = signal(true);
  padres = signal<PadreResponse[]>([]);
  usuarios = signal<UsuarioResponse[]>([]);
  columnas = ['nombrePadre', 'relacionConEstudiante', 'contactoEmergencia', 'estado', 'acciones'];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({
      padres: this.padreService.listar(),
      usuarios: this.usuarioService.listar(),
    }).subscribe({
      next: ({ padres, usuarios }) => {
        this.padres.set(padres);
        this.usuarios.set(usuarios.filter((u) => u.nombreRol === 'PADRE'));
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  abrirFormulario(padre: PadreResponse | null): void {
    const ref = this.dialog.open(PadreFormDialog, { width: '540px', data: { padre, usuarios: this.usuarios() } });
    ref.afterClosed().subscribe((request) => {
      if (!request) return;
      const operacion = padre
        ? this.padreService.actualizar(padre.idPadre, request)
        : this.padreService.registrar(request);
      operacion.subscribe({
        next: () => {
          this.notification.success(padre ? 'Padre actualizado' : 'Padre registrado');
          this.cargar();
        },
      });
    });
  }

  eliminar(padre: PadreResponse): void {
    this.confirm
      .pedir({ titulo: 'Eliminar padre', mensaje: `¿Desea eliminar a ${padre.nombrePadre}?`, peligroso: true })
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.padreService.eliminar(padre.idPadre).subscribe({
          next: () => {
            this.notification.success('Padre eliminado');
            this.cargar();
          },
        });
      });
  }
}
