import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CuentaRequest, CuentaResponse } from '../../../core/models/cuenta.model';
import { UsuarioResponse } from '../../../core/models/usuario.model';

export interface CuentaFormDialogData {
  cuenta: CuentaResponse | null;
  usuarios: UsuarioResponse[];
}

@Component({
  selector: 'app-cuenta-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>{{ data.cuenta ? 'Editar cuenta' : 'Nueva cuenta' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="formulario" class="es-form-grid">
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Usuario propietario</mat-label>
          <mat-select formControlName="idUsuario">
            @for (u of data.usuarios; track u.idUsuario) {
              <mat-option [value]="u.idUsuario">{{ u.nombre }} {{ u.apellido }} ({{ u.nombreUsuario }})</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Nombre de la cuenta</mat-label>
          <input matInput formControlName="nombreCuenta" />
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
export class CuentaFormDialog {
  dialogRef = inject(MatDialogRef<CuentaFormDialog>);
  data = inject<CuentaFormDialogData>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);

  formulario = this.fb.nonNullable.group({
    idUsuario: [this.data.cuenta?.idUsuario ?? this.data.usuarios[0]?.idUsuario ?? null, Validators.required],
    nombreCuenta: [this.data.cuenta?.nombreCuenta ?? '', Validators.required],
  });

  guardar(): void {
    const valores = this.formulario.getRawValue();
    const request: CuentaRequest = { idUsuario: valores.idUsuario!, nombreCuenta: valores.nombreCuenta };
    this.dialogRef.close(request);
  }
}
