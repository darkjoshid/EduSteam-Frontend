import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { AsignaturaRequest, AsignaturaResponse } from '../../../core/models/asignatura.model';
import { TutorResponse } from '../../../core/models/tutor.model';

export interface AsignaturaFormDialogData {
  asignatura: AsignaturaResponse | null;
  tutores: TutorResponse[];
  idTutorFijo?: number | null;
}

@Component({
  selector: 'app-asignatura-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>{{ data.asignatura ? 'Editar asignatura' : 'Nueva asignatura' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="formulario" class="es-form-grid">
        @if (!data.idTutorFijo) {
          <mat-form-field appearance="outline" class="es-full">
            <mat-label>Tutor</mat-label>
            <mat-select formControlName="idTutor">
              @for (t of data.tutores; track t.idTutor) {
                <mat-option [value]="t.idTutor">{{ t.nombreTutor }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        }
        <mat-form-field appearance="outline">
          <mat-label>Nombre de la asignatura</mat-label>
          <input matInput formControlName="nombre" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Nivel (1-12)</mat-label>
          <input matInput type="number" formControlName="nivel" min="1" max="12" />
        </mat-form-field>
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Descripción</mat-label>
          <textarea matInput rows="2" formControlName="descripcion"></textarea>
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
export class AsignaturaFormDialog {
  dialogRef = inject(MatDialogRef<AsignaturaFormDialog>);
  data = inject<AsignaturaFormDialogData>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);

  formulario = this.fb.nonNullable.group({
    idTutor: [
      this.data.asignatura?.idTutor ?? this.data.idTutorFijo ?? this.data.tutores[0]?.idTutor ?? null,
      Validators.required,
    ],
    nombre: [this.data.asignatura?.nombre ?? '', [Validators.required, Validators.maxLength(100)]],
    nivel: [this.data.asignatura?.nivel ?? 5, [Validators.required, Validators.min(1), Validators.max(12)]],
    descripcion: [this.data.asignatura?.descripcion ?? ''],
  });

guardar(): void {
  const valores = this.formulario.getRawValue();
  const request: AsignaturaRequest = {
    ...valores,
    idTutor: valores.idTutor!,
  };
  this.dialogRef.close(request);
}
}
