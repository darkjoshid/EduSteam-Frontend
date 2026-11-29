import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  cargando = signal(false);
  errorLogin = signal('');
  ocultarClave = signal(true);

  formulario = this.fb.nonNullable.group({
    nombreUsuario: ['', [Validators.required]],
    contrasenia: ['', [Validators.required]],
  });

  enviar(): void {
    this.errorLogin.set('');
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.cargando.set(true);
    this.auth.login(this.formulario.getRawValue()).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigateByUrl('/dashboard');
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        const body = error.error as { mensaje?: string; errores?: Record<string, string> } | null;
        const detalles = body?.errores ? Object.values(body.errores).filter(Boolean).join(' · ') : '';
        this.errorLogin.set(
          error.status === 401 ? 'Credenciales incorrectas. Verifica tu usuario y contraseña.' :
          error.status === 0 ? 'No se pudo conectar con el servidor. Inténtalo nuevamente.' :
          detalles || body?.mensaje || 'No se pudo iniciar sesión. Revisa tus datos e inténtalo nuevamente.'
        );
      },
    });
  }
}
