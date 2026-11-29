import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { TutorService } from '../../core/services/tutor.service';
import { EstudianteService } from '../../core/services/estudiante.service';
import { SesionService } from '../../core/services/sesion.service';
import { SesionTutoriaResponse } from '../../core/models/sesion.model';

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './dashboard-home.html',
  styleUrl: './dashboard-home.css',
})
export class DashboardHome implements OnInit {
  auth = inject(AuthService);
  private usuarioService = inject(UsuarioService);
  private tutorService = inject(TutorService);
  private estudianteService = inject(EstudianteService);
  private sesionService = inject(SesionService);

  cargando = signal(true);
  statsAdmin = signal<{ usuarios: number; tutores: number; estudiantes: number; sesiones: number } | null>(null);
  proximasSesiones = signal<SesionTutoriaResponse[]>([]);

  ngOnInit(): void {
    const rol = this.auth.rol();

    if (rol === 'ADMIN') {
      forkJoin({
        usuarios: this.usuarioService.listar(),
        tutores: this.tutorService.listar(),
        estudiantes: this.estudianteService.listar(),
        sesiones: this.sesionService.listar(),
      }).subscribe({
        next: ({ usuarios, tutores, estudiantes, sesiones }) => {
          this.statsAdmin.set({
            usuarios: usuarios.length,
            tutores: tutores.length,
            estudiantes: estudiantes.length,
            sesiones: sesiones.length,
          });
          this.cargando.set(false);
        },
        error: () => this.cargando.set(false),
      });
      return;
    }

    if (rol === 'TUTOR' || rol === 'ESTUDIANTE' || rol === 'PADRE') {
      this.sesionService.mias().subscribe({
        next: (sesiones) => {
          const activas = sesiones
            .filter((s) => s.estadoSesion !== 'CANCELADA' && s.estadoSesion !== 'COMPLETADA')
            .sort((a, b) => a.fechaSesion.localeCompare(b.fechaSesion))
            .slice(0, 5);
          this.proximasSesiones.set(activas);
          this.cargando.set(false);
        },
        error: () => this.cargando.set(false),
      });
      return;
    }

    this.cargando.set(false);
  }
}
