import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ApiErrorBody } from '../models/api-error.model';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';


export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notification = inject(NotificationService);
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (req.url.endsWith('/auth/register')) {
        return throwError(() => error);
      }
      const body = (error.error ?? {}) as ApiErrorBody;

      if (error.status === 0) {
        notification.error('No se pudo conectar con el servidor. Verifique que el backend esté activo.');
      } else if (error.status === 401) {
        if (req.url.endsWith('/auth/login')) {
          notification.error(body.mensaje || 'Credenciales incorrectas');
        } else {
          notification.error('Su sesión expiró. Inicie sesión nuevamente.');
          auth.logout();
        }
      } else if (error.status === 403) {
        notification.error(body.mensaje || 'No tiene permisos para realizar esta operación');
      } else if (error.status === 404) {
        notification.error(body.mensaje || 'El recurso solicitado no fue encontrado');
      } else if (error.status === 409) {
        notification.error(body.mensaje || 'La operación entra en conflicto con datos existentes');
      } else if (error.status === 400) {
        const detalles = body.errores ? Object.values(body.errores).join(' · ') : null;
        notification.error(detalles || body.mensaje || 'Datos de entrada no válidos');
      } else {
        notification.error(body.mensaje || 'Ocurrió un error inesperado. Intente nuevamente.');
      }

      void router;
      return throwError(() => error);
    }),
  );
};
