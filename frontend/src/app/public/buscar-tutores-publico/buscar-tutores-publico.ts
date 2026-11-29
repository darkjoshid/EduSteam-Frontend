import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { TutorService } from '../../core/services/tutor.service';
import { TutorResponse } from '../../core/models/tutor.model';

@Component({
  selector: 'app-buscar-tutores-publico',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
  ],
  templateUrl: './buscar-tutores-publico.html',
  styleUrl: './buscar-tutores-publico.css',
})
export class BuscarTutoresPublico implements OnInit {
  private tutorService = inject(TutorService);

  cargando = signal(true);
  tutores = signal<TutorResponse[]>([]);
  materia = signal('');
  nivel = signal<number | null>(null);

  niveles = Array.from({ length: 12 }, (_, i) => i + 1);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.tutorService.buscarCatalogo(this.materia() || undefined, this.nivel() ?? undefined).subscribe({
      next: (tutores) => {
        this.tutores.set(tutores);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  limpiar(): void {
    this.materia.set('');
    this.nivel.set(null);
    this.cargar();
  }
}
