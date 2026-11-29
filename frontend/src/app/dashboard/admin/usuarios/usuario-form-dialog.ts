import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { RolResponse } from '../../../core/models/rol.model';
import { UsuarioRequest, UsuarioResponse } from '../../../core/models/usuario.model';

export interface UsuarioFormDialogData {
  usuario: UsuarioResponse | null;
  roles: RolResponse[];
}

@Component({
  selector: 'app-usuario-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.usuario ? 'Editar usuario' : 'Nuevo usuario' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="formulario" class="es-form-grid">
        <mat-form-field appearance="outline">
          <mat-label>Nombres</mat-label>
          <input matInput formControlName="nombre" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Apellidos</mat-label>
          <input matInput formControlName="apellido" />
        </mat-form-field>
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>Correo electrónico</mat-label>
          <input matInput type="email" formControlName="correoElectronico" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Usuario</mat-label>
          <input matInput formControlName="nombreUsuario" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Rol</mat-label>
          <mat-select formControlName="idRol">
            @for (rol of data.roles; track rol.idRol) {
              <mat-option [value]="rol.idRol">{{ rol.nombreRol }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="es-full">
          <mat-label>{{ data.usuario ? 'Nueva contraseña (opcional)' : 'Contraseña' }}</mat-label>
          <input matInput type="password" formControlName="contrasenia" />
          @if (data.usuario) {
            <mat-hint>Déjelo en blanco para conservar la actual.</mat-hint>
          }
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
export class UsuarioFormDialog {
  dialogRef = inject(MatDialogRef<UsuarioFormDialog>);
  data = inject<UsuarioFormDialogData>(MAT_DIALOG_DATA);
  private fb = inject(FormBuilder);

  formulario = this.fb.nonNullable.group({
    nombre: [this.data.usuario?.nombre ?? '', Validators.required],
    apellido: [this.data.usuario?.apellido ?? '', Validators.required],
    correoElectronico: [this.data.usuario?.correoElectronico ?? '', [Validators.required, Validators.email]],
    nombreUsuario: [this.data.usuario?.nombreUsuario ?? '', Validators.required],
    idRol: [this.data.usuario?.idRol ?? this.data.roles[0]?.idRol ?? null, Validators.required],
    contrasenia: ['', this.data.usuario ? [] : [Validators.required, Validators.minLength(4)]],
  });

  guardar(): void {
    const valores = this.formulario.getRawValue();
    const request: UsuarioRequest = {
      idRol: valores.idRol!,
      nombreUsuario: valores.nombreUsuario,
      nombre: valores.nombre,
      apellido: valores.apellido,
      correoElectronico: valores.correoElectronico,
      contrasenia: valores.contrasenia || null,
    };
    this.dialogRef.close(request);
  }
}
