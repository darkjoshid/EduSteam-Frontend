import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { EstudianteResponse } from '../../../core/models/estudiante.model';
import { ProgresoAcademicoResponse } from '../../../core/models/progreso.model';
import { AuthService } from '../../../core/services/auth.service';
import { EstudianteService } from '../../../core/services/estudiante.service';
import { ProgresoService } from '../../../core/services/progreso.service';

@Component({
  selector: 'app-progreso-hijos',
  standalone: true,
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatTableModule,
  ],
  templateUrl: './progreso-hijos.html',
  styleUrl: '../../admin/usuarios/usuarios-list.css',
})
export class ProgresoHijos implements OnInit {
  private estudianteService = inject(EstudianteService);
  private progresoService = inject(ProgresoService);
  private auth = inject(AuthService);

  cargando = signal(true);
  cargandoProgreso = signal(false);
  hijos = signal<EstudianteResponse[]>([]);
  hijoSeleccionado = signal<number | null>(null);
  progresos = signal<ProgresoAcademicoResponse[]>([]);

  columnas = ['nombreAsignatura', 'calificacion', 'notasProgreso'];

  promedio = computed(() => {
    const lista = this.progresos();
    if (lista.length === 0) return null;
    const suma = lista.reduce((acc, p) => acc + p.calificacion, 0);
    return (suma / lista.length).toFixed(1);
  });

  ngOnInit(): void {
    const idPadre = this.auth.usuario()?.idPadre;
    if (!idPadre) {
      this.cargando.set(false);
      return;
    }
    this.estudianteService.listarPorPadre(idPadre).subscribe({
      next: (hijos) => {
        this.hijos.set(hijos);
        this.cargando.set(false);
        if (hijos.length === 1) {
          this.seleccionarHijo(hijos[0].idEstudiante);
        }
      },
      error: () => this.cargando.set(false),
    });
  }

  seleccionarHijo(idEstudiante: number): void {
    this.hijoSeleccionado.set(idEstudiante);
    this.cargandoProgreso.set(true);
    this.progresoService.porEstudiante(idEstudiante).subscribe({
      next: (progresos) => {
        this.progresos.set(progresos);
        this.cargandoProgreso.set(false);
      },
      error: () => this.cargandoProgreso.set(false),
    });
  }
}
