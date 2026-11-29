import { Component, OnInit, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EstudianteResponse } from '../../../core/models/estudiante.model';
import { AuthService } from '../../../core/services/auth.service';
import { EstudianteService } from '../../../core/services/estudiante.service';

@Component({
  selector: 'app-mi-perfil-estudiante',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './mi-perfil-estudiante.html',
  styleUrl: './mi-perfil-estudiante.css',
})
export class MiPerfilEstudiante implements OnInit {
  private estudianteService = inject(EstudianteService);
  auth = inject(AuthService);

  cargando = signal(true);
  perfil = signal<EstudianteResponse | null>(null);

  ngOnInit(): void {
    const idEstudiante = this.auth.usuario()?.idEstudiante;
    if (!idEstudiante) {
      this.cargando.set(false);
      return;
    }
    this.estudianteService.buscar(idEstudiante).subscribe({
      next: (perfil) => {
        this.perfil.set(perfil);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}
