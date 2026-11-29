import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ProgresoFormDialog } from '../../admin/progresos-admin/progreso-form-dialog';
import { AsignaturaResponse } from '../../../core/models/asignatura.model';
import { EstudianteResponse } from '../../../core/models/estudiante.model';
import { ProgresoAcademicoResponse } from '../../../core/models/progreso.model';
import { AsignaturaService } from '../../../core/services/asignatura.service';
import { AuthService } from '../../../core/services/auth.service';
import { ProgresoService } from '../../../core/services/progreso.service';
import { SesionService } from '../../../core/services/sesion.service';
import { NotificationService } from '../../../core/services/notification.service';

interface EstudianteResumen {
  idEstudiante: number;
  nombreEstudiante: string;
}

@Component({
  selector: 'app-progreso-estudiantes',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatTableModule,
    MatTooltipModule,
  ],
  templateUrl: './progreso-estudiantes.html',
  styleUrl: '../../admin/usuarios/usuarios-list.css',
})
export class ProgresoEstudiantes implements OnInit {
  private sesionService = inject(SesionService);
  private asignaturaService = inject(AsignaturaService);
  private progresoService = inject(ProgresoService);
  private auth = inject(AuthService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);

  cargando = signal(true);
  cargandoProgreso = signal(false);
  misAsignaturas = signal<AsignaturaResponse[]>([]);
  misEstudiantes = signal<EstudianteResumen[]>([]);
  estudianteSeleccionado = signal<number | null>(null);
  progresos = signal<ProgresoAcademicoResponse[]>([]);

  columnas = ['nombreAsignatura', 'calificacion', 'notasProgreso', 'acciones'];

  idsAsignaturasPropias = computed(() => new Set(this.misAsignaturas().map((a) => a.idAsignatura)));

  private get idTutor(): number {
    return this.auth.usuario()?.idTutor ?? 0;
  }

  ngOnInit(): void {
    this.cargando.set(true);
    forkJoin({
      asignaturas: this.asignaturaService.listarPorTutor(this.idTutor),
      sesiones: this.sesionService.mias(),
    }).subscribe({
      next: ({ asignaturas, sesiones }) => {
        this.misAsignaturas.set(asignaturas);
        const mapa = new Map<number, string>();
        sesiones.forEach((s) => mapa.set(s.idEstudiante, s.nombreEstudiante));
        this.misEstudiantes.set(
          Array.from(mapa.entries()).map(([idEstudiante, nombreEstudiante]) => ({ idEstudiante, nombreEstudiante })),
        );
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  seleccionarEstudiante(idEstudiante: number): void {
    this.estudianteSeleccionado.set(idEstudiante);
    this.cargandoProgreso.set(true);
    this.progresoService.porEstudiante(idEstudiante).subscribe({
      next: (progresos) => {
        this.progresos.set(progresos.filter((p) => this.idsAsignaturasPropias().has(p.idAsignatura)));
        this.cargandoProgreso.set(false);
      },
      error: () => this.cargandoProgreso.set(false),
    });
  }

  abrirFormulario(progreso: ProgresoAcademicoResponse | null): void {
    const idEstudiante = this.estudianteSeleccionado();
    if (!idEstudiante) return;

    const ref = this.dialog.open(ProgresoFormDialog, {
      width: '520px',
      data: {
        progreso,
        estudiantes: [],
        asignaturas: this.misAsignaturas(),
        idEstudianteFijo: idEstudiante,
      },
    });
    ref.afterClosed().subscribe((request) => {
      if (!request) return;
      const operacion = progreso
        ? this.progresoService.actualizar(progreso.idProgreso, { ...request, idEstudiante })
        : this.progresoService.registrar({ ...request, idEstudiante });
      operacion.subscribe({
        next: () => {
          this.notification.success(progreso ? 'Progreso actualizado' : 'Progreso registrado');
          this.seleccionarEstudiante(idEstudiante);
        },
      });
    });
  }
}
