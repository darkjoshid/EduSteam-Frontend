import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { ProgresoAcademicoResponse } from '../../../core/models/progreso.model';
import { AuthService } from '../../../core/services/auth.service';
import { ProgresoService } from '../../../core/services/progreso.service';

@Component({
  selector: 'app-mi-progreso-estudiante',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatProgressSpinnerModule, MatTableModule],
  templateUrl: './mi-progreso-estudiante.html',
  styleUrl: '../../admin/usuarios/usuarios-list.css',
})
export class MiProgresoEstudiante implements OnInit {
  private progresoService = inject(ProgresoService);
  private auth = inject(AuthService);

  cargando = signal(true);
  progresos = signal<ProgresoAcademicoResponse[]>([]);
  columnas = ['nombreAsignatura', 'calificacion', 'notasProgreso'];

  promedio = computed(() => {
    const lista = this.progresos();
    if (lista.length === 0) return 0;
    return lista.reduce((suma, p) => suma + p.calificacion, 0) / lista.length;
  });

  ngOnInit(): void {
    const idEstudiante = this.auth.usuario()?.idEstudiante;
    if (!idEstudiante) {
      this.cargando.set(false);
      return;
    }
    this.progresoService.porEstudiante(idEstudiante).subscribe({
      next: (progresos) => {
        this.progresos.set(progresos);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}
