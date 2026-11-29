import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';
import { RegisterRequest } from '../../core/models/auth.model';

type RolRegistro = 'ESTUDIANTE' | 'TUTOR' | 'PADRE';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('contrasenia')?.value;
  const confirmation = control.get('confirmarContrasenia')?.value;

  // Mientras ambos campos estén vacíos, Validators.required se encarga del error.
  if (!password || !confirmation) return null;
  return password === confirmation ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  cargando = signal(false);
  errorRegistro = signal<string | null>(null);
  ocultarClave = signal(true);
  ocultarConfirmacion = signal(true);
  rolSeleccionado = signal<RolRegistro>('ESTUDIANTE');

  formulario = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(80)]],
    apellido: ['', [Validators.required, Validators.maxLength(80)]],
    correoElectronico: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    nombreUsuario: ['', [Validators.required, Validators.maxLength(50)]],
    contrasenia: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(60)]],
    confirmarContrasenia: ['', [Validators.required]],
    // estudiante
    nivelEscolar: [10, [Validators.min(1), Validators.max(12)]],
    escuela: [''],
    edad: [15, [Validators.min(3), Validators.max(25)]],
    // tutor
    biografia: [''],
    aniosExperiencia: [0, [Validators.min(0), Validators.max(60)]],
    // padre
    direccion: [''],
    contactoEmergencia: [''],
    relacionConEstudiante: [''],
  }, { validators: passwordMatchValidator });

  seleccionarRol(rol: RolRegistro): void {
    this.rolSeleccionado.set(rol);
    this.errorRegistro.set(null);
  }

  private obtenerMensajeError(error: HttpErrorResponse): string {
    const respuesta = error.error as { mensaje?: string; errores?: Record<string, string> } | null;
    const errores = respuesta?.errores ? Object.values(respuesta.errores).filter(Boolean) : [];
    if (errores.length) return errores.join(' · ');
    if (respuesta?.mensaje) return respuesta.mensaje;
    if (error.status === 0) return 'No se pudo conectar con el servidor. Inténtalo nuevamente.';
    if (error.status === 409) return 'El nombre de usuario o el correo electrónico ya están registrados.';
    return 'No se pudo crear la cuenta. Revisa los datos e inténtalo nuevamente.';
  }

  enviar(): void {
    this.errorRegistro.set(null);
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();
    const request: RegisterRequest = {
      nombreUsuario: valores.nombreUsuario,
      contrasenia: valores.contrasenia,
      nombre: valores.nombre,
      apellido: valores.apellido,
      correoElectronico: valores.correoElectronico,
      rol: this.rolSeleccionado(),
    };

    if (this.rolSeleccionado() === 'ESTUDIANTE') {
      request.nivelEscolar = valores.nivelEscolar;
      request.escuela = valores.escuela || undefined;
      request.edad = valores.edad;
    } else if (this.rolSeleccionado() === 'TUTOR') {
      request.biografia = valores.biografia || undefined;
      request.aniosExperiencia = valores.aniosExperiencia;
    } else {
      request.direccion = valores.direccion || undefined;
      request.contactoEmergencia = valores.contactoEmergencia || undefined;
      request.relacionConEstudiante = valores.relacionConEstudiante || undefined;
    }

    this.cargando.set(true);
    this.auth.register(request).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigateByUrl('/dashboard');
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        this.errorRegistro.set(this.obtenerMensajeError(error));
      },
    });
  }
}
