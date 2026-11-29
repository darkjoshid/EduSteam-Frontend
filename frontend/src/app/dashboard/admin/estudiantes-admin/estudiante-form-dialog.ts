import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { EstudianteRequest, EstudianteResponse } from '../../../core/models/estudiante.model';
import { PadreResponse } from '../../../core/models/padre.model';
import { UsuarioResponse } from '../../../core/models/usuario.model';

export interface EstudianteFormDialogData {
  estudiante: EstudianteResponse | null;
  usuarios: UsuarioResponse[];
  padres: PadreResponse[];
}

@Component({
  selector: 'app-estudiante-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>{{ data.estudiante ? 'Editar estudiante' : 'Nuevo estudiante' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="formulario" class="es-form-grid">
        @if (!data.estudiante) {
          <mat-form-field appearance="outline" class="es-full">
            <mat-label>Usuario (rol ESTUDIANTE)</mat-label>
            <mat-select formControlName="idUsuario">
              @for (u of data.usuarios; track u.idUsuario) {
                <mat-option [value]="u.idUsuario">{{ u.nombre }} {{ u.apellido }} ({{ u.nombreUsuario }})</mat-option>
              }
            </mat-select>
          </mat-form-field>
        }
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Padre / apoderado (opcional)</mat-label>
          <mat-select formControlName="idPadre">
            <mat-option [value]="null">Sin apoderado asignado</mat-option>
            @for (p of data.padres; track p.idPadre) {
              <mat-option [value]="p.idPadre">{{ p.nombrePadre }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Nivel escolar (1-12)</mat-label>
          <input matInput type="number" formControlName="nivelEscolar" min="1" max="12" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Edad</mat-label>
          <input matInput type="number" formControlName="edad" min="3" max="25" />
        </mat-form-field>
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Escuela</mat-label>
          <input matInput formControlName="escuela" />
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
export class EstudianteFormDialog {
  dialogRef = inject(MatDialogRef<EstudianteFormDialog>);
  data = inject<EstudianteFormDialogData>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);

  formulario = this.fb.nonNullable.group({
    idUsuario: [this.data.estudiante?.idUsuario ?? this.data.usuarios[0]?.idUsuario ?? null, Validators.required],
    idPadre: [this.data.estudiante?.idPadre ?? null],
    nivelEscolar: [this.data.estudiante?.nivelEscolar ?? 5, [Validators.required, Validators.min(1), Validators.max(12)]],
    edad: [this.data.estudiante?.edad ?? 10, [Validators.required, Validators.min(3), Validators.max(25)]],
    escuela: [this.data.estudiante?.escuela ?? ''],
  });

  guardar(): void {
  const valores = this.formulario.getRawValue();
  const request: EstudianteRequest = {
    ...valores,
    idUsuario: valores.idUsuario!,
  };
  this.dialogRef.close(request);
}
}
