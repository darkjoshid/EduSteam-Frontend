import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { EstudianteResponse } from '../../../core/models/estudiante.model';
import { SesionTutoriaRequest } from '../../../core/models/sesion.model';
import { TutorResponse } from '../../../core/models/tutor.model';
import { SesionService } from '../../../core/services/sesion.service';

export interface ReservarSesionDialogData {
  tutor: TutorResponse;
  idEstudianteFijo?: number | null;
  nombreEstudianteFijo?: string | null;
  hijos?: EstudianteResponse[];
}

interface OpcionHora {
  valor: string;
  etiqueta: string;
  minutosTotales: number;
}

@Component({
  selector: 'app-reservar-sesion-dialog',
  standalone: true,
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'es-PE' },
  ],
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDatepickerModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  template: `
    <h2 mat-dialog-title>Reservar sesión con {{ data.tutor.nombreTutor }}</h2>
    <mat-dialog-content>
      <form [formGroup]="formulario" class="es-form-grid">
        @if (data.hijos && data.hijos.length) {
          <mat-form-field appearance="outline" class="es-full">
            <mat-label>¿Para cuál de tus hijos?</mat-label>
            <mat-select formControlName="idEstudiante">
              @for (h of data.hijos; track h.idEstudiante) {
                <mat-option [value]="h.idEstudiante">{{ h.nombreEstudiante }}</mat-option>
              }
            </mat-select>
            <mat-hint>Sesión para: {{ nombreEstudianteSeleccionado }}</mat-hint>
          </mat-form-field>
        } @else if (data.nombreEstudianteFijo) {
          <div class="es-estudiante-seleccionado es-full">
            <span>Sesión para</span>
            <strong>{{ data.nombreEstudianteFijo }}</strong>
          </div>
        }

        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Asignatura</mat-label>
          <mat-select formControlName="idAsignatura">
            @for (a of data.tutor.asignaturas; track a.idAsignatura) {
              <mat-option [value]="a.idAsignatura">{{ a.nombre }} · Nivel {{ a.nivel }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Fecha</mat-label>
          <input
            matInput
            [matDatepicker]="picker"
            [min]="fechaMinima"
            [matDatepickerFilter]="fechaConDisponibilidad"
            formControlName="fechaSesion"
            (dateChange)="alCambiarFecha()"
            (click)="picker.open()"
            readonly
          />
          <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
          <mat-datepicker #picker [dateClass]="claseFecha"></mat-datepicker>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Hora inicio</mat-label>
          <mat-select
            formControlName="horaInicio"
            placeholder="Elige hora"
            (selectionChange)="alCambiarHoraInicio($event.value)"
          >
            @for (h of horasInicioDisponibles(); track h.valor) {
              <mat-option [value]="h.valor">{{ h.etiqueta }}</mat-option>
            }
          </mat-select>
          <mat-icon matSuffix>schedule</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Hora fin</mat-label>
          <mat-select formControlName="horaFin" placeholder="Elige fin">
            @for (h of horasFinDisponibles(); track h.valor) {
              <mat-option [value]="h.valor">{{ h.etiqueta }}</mat-option>
            }
          </mat-select>
          <mat-icon matSuffix>schedule</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Observaciones (opcional)</mat-label>
          <textarea matInput rows="2" formControlName="observaciones"></textarea>
        </mat-form-field>
      </form>
      <div class="es-leyenda-calendario es-full">
        <span><i class="es-dia-disponible"></i> Fecha con horarios disponibles</span>
        <span><i class="es-dia-ocupado"></i> Sin horarios disponibles</span>
      </div>

      @if (error()) {
        <p class="es-dialog-error">{{ error() }}</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancelar</button>
      <button mat-flat-button color="primary" (click)="guardar()">
        Reservar
      </button>
    </mat-dialog-actions>
  `,

  styles: [`
    .es-dialog-error { color: var(--es-danger); font-size: 13px; margin: 4px 0 0; }
    .es-estudiante-seleccionado {
      display: flex; flex-direction: column; gap: 3px; padding: 10px 12px;
      border: 1px solid var(--es-border, #e5e7eb); border-radius: 10px;
      background: #f8fafc; color: #161d46; font-size: 13px;
    }
    .es-estudiante-seleccionado span { color: #64748b; }
    .es-estudiante-seleccionado strong { font-weight: 600; }
    .es-leyenda-calendario { display:flex; gap:14px; flex-wrap:wrap; color:#64748b; font-size:12px; }
    .es-leyenda-calendario span { display:flex; align-items:center; gap:6px; }
    .es-leyenda-calendario i { width:9px; height:9px; border-radius:50%; display:inline-block; background:#16a34a; }
    .es-leyenda-calendario .es-dia-ocupado { background:#dc2626; }
  `],
})
export class ReservarSesionDialog implements OnInit {
  dialogRef = inject(MatDialogRef<ReservarSesionDialog>);
  data = inject<ReservarSesionDialogData>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);
  private sesionService = inject(SesionService);
  private sesionesTutor = signal<{ fechaSesion: string; horaInicio: string; horaFin: string }[]>([]);

  ngOnInit(): void {
    this.sesionService.disponibilidadTutor(this.data.tutor.idTutor).subscribe({
      next: (sesiones) => this.sesionesTutor.set(sesiones),
      error: () => this.error.set('No se pudo consultar la agenda del tutor. La disponibilidad se validará al confirmar.'),
    });
  }

  fechaConDisponibilidad = (fecha: Date | null): boolean => !fecha || !this.diaCompletoOcupado(fecha);
  claseFecha = (fecha: Date): string => this.diaCompletoOcupado(fecha) ? 'es-fecha-sin-cupos' : 'es-fecha-con-cupos';

  private diaCompletoOcupado(fecha: Date): boolean {
    const dia = this.formatearFechaISO(fecha);
    const sesiones = this.sesionesTutor().filter((s) => s.fechaSesion === dia);
    if (!sesiones.length) return false;
    return this.todasLasHoras.filter((h) => h.minutosTotales <= 22 * 60 - 15)
      .every((h) => this.hayCruce(dia, h.minutosTotales, h.minutosTotales + 60));
  }

  private hayCruce(fecha: string, inicio: number, fin: number): boolean {
    return this.sesionesTutor().some((sesion) => {
      if (sesion.fechaSesion !== fecha) return false;
      const desde = this.aMinutos(sesion.horaInicio.slice(0, 5));
      const hasta = this.aMinutos(sesion.horaFin.slice(0, 5));
      return inicio < hasta && fin > desde;
    });
  }

  error = signal('');
  readonly fechaMinima = this.obtenerHoySinHora();
  private readonly todasLasHoras = this.generarBloquesDeTiempo(7, 22, 15);

  private fechaSeleccionada = signal<Date | null>(null);
  private horaInicioSeleccionada = signal<string>('');

  formulario = this.fb.group({
    idEstudiante: [this.data.idEstudianteFijo ?? this.data.hijos?.[0]?.idEstudiante ?? null, Validators.required],
    idAsignatura: [this.data.tutor.asignaturas[0]?.idAsignatura ?? null, Validators.required],
    fechaSesion: [null as Date | null, Validators.required],
    horaInicio: ['', Validators.required],
    horaFin: [{ value: '', disabled: true }, Validators.required],
    observaciones: [''],
  });

  // Filtra horas pasadas si la fecha elegida es hoy
  horasInicioDisponibles = computed<OpcionHora[]>(() => {
    const fecha = this.fechaSeleccionada();
    const limite = 22 * 60 - 15; // Último inicio posible: 21:45
    const base = this.todasLasHoras.filter((h) => h.minutosTotales <= limite);

    if (!fecha) return base;
    const fechaISO = this.formatearFechaISO(fecha);
    const sinCruces = base.filter((h) => !this.hayCruce(fechaISO, h.minutosTotales, h.minutosTotales + 60));
    if (!this.esHoy(fecha)) return sinCruces;

    const ahora = new Date();
    const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
    return sinCruces.filter((h) => h.minutosTotales > minutosActuales);
  });

  // Muestra solo horas entre +15 min y +4 horas desde la hora de inicio, con etiqueta de duración
  horasFinDisponibles = computed<OpcionHora[]>(() => {
    const inicioStr = this.horaInicioSeleccionada();
    if (!inicioStr) return [];

    const inicioMin = this.aMinutos(inicioStr);
    return this.todasLasHoras
      .filter((h) => {
        const diff = h.minutosTotales - inicioMin;
        return diff >= 15 && diff <= 240;
      })
      .map((h) => ({
        ...h,
        etiqueta: `${h.valor} (${this.formatearDuracion(h.minutosTotales - inicioMin)})`,
      }));
  });

  alCambiarFecha(): void {
    const fecha = this.formulario.controls.fechaSesion.value;
    this.fechaSeleccionada.set(fecha);

    // Si la hora ya elegida quedó en el pasado para hoy, la limpiamos
    const inicioActual = this.formulario.controls.horaInicio.value;
    if (inicioActual && !this.horasInicioDisponibles().some((h) => h.valor === inicioActual)) {
      this.formulario.patchValue({ horaInicio: '', horaFin: '' });
      this.horaInicioSeleccionada.set('');
      this.formulario.controls.horaFin.disable();
    }
  }

  alCambiarHoraInicio(valor: string): void {
    this.horaInicioSeleccionada.set(valor);
    this.formulario.controls.horaFin.enable();

    // Sugiere automáticamente 1 hora de duración (o la primera disponible)
    const inicioMin = this.aMinutos(valor);
    const opciones = this.horasFinDisponibles();
    const sugerida = opciones.find((o) => o.minutosTotales === inicioMin + 60) ?? opciones[0];
    this.formulario.controls.horaFin.setValue(sugerida ? sugerida.valor : '');
  }

  get nombreEstudianteSeleccionado(): string {
    const idEstudiante = this.formulario.controls.idEstudiante.value;
    return this.data.hijos?.find((hijo) => hijo.idEstudiante === idEstudiante)?.nombreEstudiante
      ?? this.data.nombreEstudianteFijo
      ?? '';
  }

  guardar(): void {
    const valores = this.formulario.getRawValue();
    this.error.set('');
    if (this.formulario.invalid || !valores.fechaSesion || !valores.horaInicio || !valores.horaFin) {
      this.formulario.markAllAsTouched();
      this.error.set('Completa todos los campos obligatorios.');
      return;
    }
    if (valores.fechaSesion < this.fechaMinima) {
      this.error.set('Selecciona una fecha igual o posterior a hoy.');
      return;
    }
    const fechaISO = this.formatearFechaISO(valores.fechaSesion);
    if (this.hayCruce(fechaISO, this.aMinutos(valores.horaInicio), this.aMinutos(valores.horaFin))) {
      this.error.set('Ese horario ya está ocupado. Selecciona otra hora disponible.');
      return;
    }

    const request: SesionTutoriaRequest = {
      idTutor: this.data.tutor.idTutor,
      idEstudiante: valores.idEstudiante!,
      idAsignatura: valores.idAsignatura!,
      fechaSesion: this.formatearFechaISO(valores.fechaSesion),
      horaInicio: `${valores.horaInicio}:00`,
      horaFin: `${valores.horaFin}:00`,
      observaciones: valores.observaciones || undefined,
    };
    this.dialogRef.close(request);
  }

  private generarBloquesDeTiempo(horaDesde: number, horaHasta: number, pasoMin: number): OpcionHora[] {
    const lista: OpcionHora[] = [];
    for (let min = horaDesde * 60; min <= horaHasta * 60; min += pasoMin) {
      const h = String(Math.floor(min / 60)).padStart(2, '0');
      const m = String(min % 60).padStart(2, '0');
      const valor = `${h}:${m}`;
      lista.push({ valor, etiqueta: valor, minutosTotales: min });
      }
      return lista;
      }
      private aMinutos(hora: string): number {
      const [h, m] = hora.split(':').map(Number);
      return h * 60 + m;
      }
      private formatearDuracion(minutos: number): string {
      const h = Math.floor(minutos / 60);
      const m = minutos % 60;
      if (h === 0) return `${m} min`;
      if (m === 0) return h === 1 ? '1 hora' : `${h} horas`;
      return `${h} h ${m} min`;
      }
      private obtenerHoySinHora(): Date {
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      return hoy;
      }
      private esHoy(fecha: Date): boolean {
      const hoy = new Date();
      return (
      fecha.getDate() === hoy.getDate() &&
      fecha.getMonth() === hoy.getMonth() &&
      fecha.getFullYear() === hoy.getFullYear()
      );
      }
      private formatearFechaISO(fecha: Date): string {
      const anio = fecha.getFullYear();
      const mes = String(fecha.getMonth() + 1).padStart(2, '0');
      const dia = String(fecha.getDate()).padStart(2, '0');
      return `${anio}-${mes}-${dia}`;
}
}