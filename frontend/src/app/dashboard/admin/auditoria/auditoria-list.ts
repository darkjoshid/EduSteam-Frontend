import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuditoriaResponse } from '../../../core/models/auditoria.model';
import { AuditoriaService } from '../../../core/services/auditoria.service';

@Component({
  selector: 'app-auditoria-list',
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
  templateUrl: './auditoria-list.html',
  styleUrl: '../usuarios/usuarios-list.css',
})
export class AuditoriaList implements OnInit {
  private auditoriaService = inject(AuditoriaService);

  cargando = signal(true);
  eventos = signal<AuditoriaResponse[]>([]);
  columnas = ['metodo', 'entidad', 'usuarioRegistro', 'fechaRegistro', 'usuarioEditar', 'usuarioEliminar'];

  /**
   * Se ejecuta cada vez que la ruta se activa (p. ej. al cambiar de pestaña
   * del panel y volver a Auditoría), además de poder refrescarse manualmente.
   */
  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.auditoriaService.listar().subscribe({
      next: (eventos) => {
        this.eventos.set(
          [...eventos].sort((a, b) => b.fechaRegistro.localeCompare(a.fechaRegistro)),
        );
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  metodoColor(metodo: string | null): string {
    switch (metodo) {
      case 'POST':
        return 'es-chip-ok';
      case 'DELETE':
        return 'es-chip-off';
      default:
        return '';
    }
  }
}
