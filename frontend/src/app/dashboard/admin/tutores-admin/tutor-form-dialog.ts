import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TutorRequest, TutorResponse } from '../../../core/models/tutor.model';
import { UsuarioResponse } from '../../../core/models/usuario.model';

export interface TutorFormDialogData {
  tutor: TutorResponse | null;
  usuarios: UsuarioResponse[];
}

@Component({
  selector: 'app-tutor-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>{{ data.tutor ? 'Editar tutor' : 'Nuevo tutor' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="formulario" class="es-form-grid">
        @if (!data.tutor) {
          <mat-form-field appearance="outline" class="es-full">
            <mat-label>Usuario (rol TUTOR)</mat-label>
            <mat-select formControlName="idUsuario">
              @for (u of data.usuarios; track u.idUsuario) {
                <mat-option [value]="u.idUsuario">{{ u.nombre }} {{ u.apellido }} ({{ u.nombreUsuario }})</mat-option>
              }
            </mat-select>
          </mat-form-field>
        }
        <mat-form-field appearance="outline">
          <mat-label>Años de experiencia</mat-label>
          <input matInput type="number" formControlName="aniosExperiencia" min="0" max="60" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Calificación (0-5)</mat-label>
          <input matInput type="number" step="0.1" formControlName="calificacion" min="0" max="5" />
        </mat-form-field>
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Biografía</mat-label>
          <textarea matInput rows="3" formControlName="biografia"></textarea>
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
export class TutorFormDialog {
  dialogRef = inject(MatDialogRef<TutorFormDialog>);
  data = inject<TutorFormDialogData>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);

  formulario = this.fb.nonNullable.group({
    idUsuario: [this.data.tutor?.idUsuario ?? this.data.usuarios[0]?.idUsuario ?? null, Validators.required],
    aniosExperiencia: [this.data.tutor?.aniosExperiencia ?? 0, [Validators.required, Validators.min(0), Validators.max(60)]],
    calificacion: [this.data.tutor?.calificacion ?? null],
    biografia: [this.data.tutor?.biografia ?? ''],
  });

  guardar(): void {
    const valores = this.formulario.getRawValue();
    const request: TutorRequest = {
      idUsuario: valores.idUsuario!,
      aniosExperiencia: valores.aniosExperiencia,
      calificacion: valores.calificacion,
      biografia: valores.biografia,
    };
    this.dialogRef.close(request);
  }
}
