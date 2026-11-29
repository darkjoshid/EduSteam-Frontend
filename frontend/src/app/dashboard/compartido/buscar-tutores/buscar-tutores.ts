import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { EstudianteResponse } from '../../../core/models/estudiante.model';
import { SesionTutoriaRequest } from '../../../core/models/sesion.model';
import { TutorResponse } from '../../../core/models/tutor.model';
import { AuthService } from '../../../core/services/auth.service';
import { EstudianteService } from '../../../core/services/estudiante.service';
import { NotificationService } from '../../../core/services/notification.service';
import { SesionService } from '../../../core/services/sesion.service';
import { TutorService } from '../../../core/services/tutor.service';
import { ReservarSesionDialog } from './reservar-sesion-dialog';

@Component({
  selector: 'app-buscar-tutores',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
  ],
  templateUrl: './buscar-tutores.html',
  styleUrl: '../../../public/buscar-tutores-publico/buscar-tutores-publico.css',
})
export class BuscarTutores implements OnInit {
  private tutorService = inject(TutorService);
  private estudianteService = inject(EstudianteService);
  private auth = inject(AuthService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);
  private sesionService = inject(SesionService);

  cargando = signal(true);
  tutores = signal<TutorResponse[]>([]);
  hijos = signal<EstudianteResponse[]>([]);
  cargandoHijos = signal(false);
  materia = signal('');
  nivel = signal<number | null>(null);
  niveles = Array.from({ length: 12 }, (_, i) => i + 1);

  ngOnInit(): void {
    const usuario = this.auth.usuario();
    if (usuario?.nombreRol === 'PADRE' && usuario.idPadre) {
      this.cargandoHijos.set(true);
      this.estudianteService.listarPorPadre(usuario.idPadre).subscribe({
        next: (hijos) => {
          this.hijos.set(hijos);
          this.cargandoHijos.set(false);
        },
        error: () => {
          this.cargandoHijos.set(false);
          this.notification.error('No se pudieron cargar los estudiantes asociados a tu cuenta.');
        },
      });
    }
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

  reservar(tutor: TutorResponse): void {
    if (tutor.asignaturas.length === 0) {
      this.notification.error('Este tutor aún no tiene asignaturas publicadas.');
      return;
    }
    const usuario = this.auth.usuario();
    const esPadre = usuario?.nombreRol === 'PADRE';

    if (esPadre && this.cargandoHijos()) {
      this.notification.info('Espera un momento mientras cargamos los estudiantes asociados a tu cuenta.');
      return;
    }
    if (esPadre && this.hijos().length === 0) {
      this.notification.error('Primero necesitas tener un estudiante asociado a tu cuenta para reservar sesiones.');
      return;
    }
    if (!esPadre && !usuario?.idEstudiante) {
      this.notification.error('No encontramos el perfil de estudiante de tu cuenta.');
      return;
    }

    const ref = this.dialog.open(ReservarSesionDialog, {
      width: '540px',
      data: {
        tutor,
        idEstudianteFijo: esPadre ? null : usuario?.idEstudiante,
        nombreEstudianteFijo: esPadre ? null : usuario?.nombreCompleto,
        hijos: esPadre ? this.hijos() : undefined,
      },
    });

    ref.afterClosed().subscribe((request: SesionTutoriaRequest | undefined) => {
      if (!request) return;
      this.sesionService.registrar(request).subscribe({
        next: () => this.notification.success('Sesión reservada correctamente'),
        error: (error) => {
          const mensaje = error?.error?.message || error?.error?.detail ||
            'No se pudo reservar la sesión. Verifica la fecha y la disponibilidad del tutor y del estudiante.';
          this.notification.error(mensaje);
        },
      });
    });
  }
}
