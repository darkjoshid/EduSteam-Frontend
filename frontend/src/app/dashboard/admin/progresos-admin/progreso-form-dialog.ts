import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { AsignaturaResponse } from '../../../core/models/asignatura.model';
import { EstudianteResponse } from '../../../core/models/estudiante.model';
import { ProgresoAcademicoRequest, ProgresoAcademicoResponse } from '../../../core/models/progreso.model';

export interface ProgresoFormDialogData {
  progreso: ProgresoAcademicoResponse | null;
  estudiantes: EstudianteResponse[];
  asignaturas: AsignaturaResponse[];
  idEstudianteFijo?: number | null;
}

@Component({
  selector: 'app-progreso-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>{{ data.progreso ? 'Editar progreso' : 'Registrar progreso' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="formulario" class="es-form-grid">
        @if (!data.idEstudianteFijo) {
          <mat-form-field appearance="outline" class="es-full">
            <mat-label>Estudiante</mat-label>
            <mat-select formControlName="idEstudiante">
              @for (e of data.estudiantes; track e.idEstudiante) {
                <mat-option [value]="e.idEstudiante">{{ e.nombreEstudiante }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        }
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Asignatura</mat-label>
          <mat-select formControlName="idAsignatura">
            @for (a of data.asignaturas; track a.idAsignatura) {
              <mat-option [value]="a.idAsignatura">{{ a.nombre }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Calificación (0-20)</mat-label>
          <input matInput type="number" step="0.1" formControlName="calificacion" min="0" max="20" />
        </mat-form-field>
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Notas de progreso</mat-label>
          <textarea matInput rows="3" formControlName="notasProgreso"></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancelar</button>
      <button mat-flat-button color="primary" [disabled]="formulario.invalid" (click)="guardar()">
        Guardar
      </button>
    </mat-dialog-actions>
  `,
})
export class ProgresoFormDialog {
  dialogRef = inject(MatDialogRef<ProgresoFormDialog>);
  data = inject<ProgresoFormDialogData>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);

  formulario = this.fb.nonNullable.group({
    idEstudiante: [
      this.data.progreso?.idEstudiante ?? this.data.idEstudianteFijo ?? this.data.estudiantes[0]?.idEstudiante ?? null,
      Validators.required,
    ],
    idAsignatura: [
      this.data.progreso?.idAsignatura ?? this.data.asignaturas[0]?.idAsignatura ?? null,
      Validators.required,
    ],
    calificacion: [
      this.data.progreso?.calificacion ?? 15,
      [Validators.required, Validators.min(0), Validators.max(20)],
    ],
    notasProgreso: [this.data.progreso?.notasProgreso ?? ''],
  });

  guardar(): void {
    const valores = this.formulario.getRawValue();
    const request: ProgresoAcademicoRequest = {
      idEstudiante: valores.idEstudiante!,
      idAsignatura: valores.idAsignatura!,
      calificacion: valores.calificacion,
      notasProgreso: valores.notasProgreso,
    };
    this.dialogRef.close(request);
  }
}
