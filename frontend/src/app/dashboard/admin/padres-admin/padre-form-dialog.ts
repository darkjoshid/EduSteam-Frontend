import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { PadreRequest, PadreResponse } from '../../../core/models/padre.model';
import { UsuarioResponse } from '../../../core/models/usuario.model';

export interface PadreFormDialogData {
  padre: PadreResponse | null;
  usuarios: UsuarioResponse[];
}

@Component({
  selector: 'app-padre-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>{{ data.padre ? 'Editar padre' : 'Nuevo padre' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="formulario" class="es-form-grid">
        @if (!data.padre) {
          <mat-form-field appearance="outline" class="es-full">
            <mat-label>Usuario (rol PADRE)</mat-label>
            <mat-select formControlName="idUsuario">
              @for (u of data.usuarios; track u.idUsuario) {
                <mat-option [value]="u.idUsuario">{{ u.nombre }} {{ u.apellido }} ({{ u.nombreUsuario }})</mat-option>
              }
            </mat-select>
          </mat-form-field>
        }
        <mat-form-field appearance="outline">
          <mat-label>Relación con el estudiante</mat-label>
          <input matInput formControlName="relacionConEstudiante" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Contacto de emergencia</mat-label>
          <input matInput formControlName="contactoEmergencia" />
        </mat-form-field>
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Dirección</mat-label>
          <input matInput formControlName="direccion" />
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
export class PadreFormDialog {
  dialogRef = inject(MatDialogRef<PadreFormDialog>);
  data = inject<PadreFormDialogData>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);

  formulario = this.fb.nonNullable.group({
    idUsuario: [this.data.padre?.idUsuario ?? this.data.usuarios[0]?.idUsuario ?? null, Validators.required],
    relacionConEstudiante: [this.data.padre?.relacionConEstudiante ?? ''],
    contactoEmergencia: [this.data.padre?.contactoEmergencia ?? ''],
    direccion: [this.data.padre?.direccion ?? ''],
  });

  guardar(): void {
  const valores = this.formulario.getRawValue();
  const request: PadreRequest = {
    ...valores,
    idUsuario: valores.idUsuario!,
  };
  this.dialogRef.close(request);
}
}
