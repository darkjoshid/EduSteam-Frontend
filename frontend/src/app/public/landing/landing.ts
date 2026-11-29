import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './landing.html',
  styleUrl: './landing.css',
})
export class Landing {
  testimonios = [
    {
      nombre: 'Valeria M.',
      universidad: 'UPC · Ingeniería de Sistemas',
      texto: 'Encontré un tutor de matemáticas en minutos. Las sesiones en vivo me ayudaron a subir mis notas todo el ciclo.',
    },
    {
      nombre: 'Jorge P.',
      universidad: 'UPC · Administración',
      texto: 'La plataforma es muy clara: reservo, confirmo y veo mi progreso académico en un solo lugar.',
    },
    {
      nombre: 'Andrea S.',
      universidad: 'UPC · Contabilidad',
      texto: 'Como padre de familia puedo ver las sesiones y el avance de mi hija sin llamar al tutor cada semana.',
    },
    {
      nombre: 'Renato C.',
      universidad: 'UPC · Ciencias',
      texto: 'Los tutores están verificados y el seguimiento de cada sesión me da mucha confianza.',
    },
  ];
}
