import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { RolRequest, RolResponse } from '../../../core/models/rol.model';

@Component({
  selector: 'app-rol-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>{{ rol ? 'Editar rol' : 'Nuevo rol' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="formulario" class="es-form-grid">
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Nombre del rol</mat-label>
          <input matInput formControlName="nombreRol" />
        </mat-form-field>
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Descripción</mat-label>
          <textarea matInput rows="2" formControlName="descripcionRol"></textarea>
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
export class RolFormDialog {
  dialogRef = inject(MatDialogRef<RolFormDialog>);
  rol = inject<RolResponse | null>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);

  formulario = this.fb.nonNullable.group({
    nombreRol: [this.rol?.nombreRol ?? '', Validators.required],
    descripcionRol: [this.rol?.descripcionRol ?? ''],
  });

  guardar(): void {
    const request: RolRequest = this.formulario.getRawValue();
    this.dialogRef.close(request);
  }
}
