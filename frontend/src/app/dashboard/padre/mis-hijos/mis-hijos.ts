import { Component, OnInit, inject, signal } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EstudianteResponse } from '../../../core/models/estudiante.model';
import { AuthService } from '../../../core/services/auth.service';
import { EstudianteService } from '../../../core/services/estudiante.service';

@Component({
  selector: 'app-mis-hijos',
  standalone: true,
  imports: [MatChipsModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './mis-hijos.html',
  styleUrl: './mis-hijos.css',
})
export class MisHijos implements OnInit {
  private estudianteService = inject(EstudianteService);
  private auth = inject(AuthService);

  cargando = signal(true);
  hijos = signal<EstudianteResponse[]>([]);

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
      },
      error: () => this.cargando.set(false),
    });
  }
}
