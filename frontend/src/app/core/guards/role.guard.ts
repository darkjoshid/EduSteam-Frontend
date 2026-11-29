import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { RolNombre } from '../models/auth.model';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const rolesPermitidos = (route.data?.['roles'] as RolNombre[] | undefined) ?? [];
  const rolActual = auth.rol();

  if (rolActual && rolesPermitidos.includes(rolActual)) {
    return true;
  }
  return router.createUrlTree(['/dashboard']);
};
