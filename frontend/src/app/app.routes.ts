import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./public/public-layout/public-layout').then((m) => m.PublicLayout),
    children: [
      {
        path: '',
        loadComponent: () => import('./public/landing/landing').then((m) => m.Landing),
      },
      {
        path: 'tutores',
        loadComponent: () =>
          import('./public/buscar-tutores-publico/buscar-tutores-publico').then(
            (m) => m.BuscarTutoresPublico,
          ),
      },
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () => import('./public/login/login').then((m) => m.Login),
      },
      {
        path: 'registro',
        canActivate: [guestGuard],
        loadComponent: () => import('./public/register/register').then((m) => m.Register),
      },
    ],
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./dashboard/dashboard-layout/dashboard-layout').then((m) => m.DashboardLayout),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./dashboard/dashboard-home/dashboard-home').then((m) => m.DashboardHome),
      },
      // ---------------- ADMIN ----------------
      {
        path: 'admin/usuarios',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () =>
          import('./dashboard/admin/usuarios/usuarios-list').then((m) => m.UsuariosList),
      },
      {
        path: 'admin/roles',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () => import('./dashboard/admin/roles/roles-list').then((m) => m.RolesList),
      },
      {
        path: 'admin/cuentas',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () =>
          import('./dashboard/admin/cuentas/cuentas-list').then((m) => m.CuentasList),
      },
      {
        path: 'admin/auditoria',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () =>
          import('./dashboard/admin/auditoria/auditoria-list').then((m) => m.AuditoriaList),
      },
      {
        path: 'admin/tutores',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () =>
          import('./dashboard/admin/tutores-admin/tutores-admin-list').then(
            (m) => m.TutoresAdminList,
          ),
      },
      {
        path: 'admin/padres',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () =>
          import('./dashboard/admin/padres-admin/padres-admin-list').then(
            (m) => m.PadresAdminList,
          ),
      },
      {
        path: 'admin/estudiantes',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () =>
          import('./dashboard/admin/estudiantes-admin/estudiantes-admin-list').then(
            (m) => m.EstudiantesAdminList,
          ),
      },
      {
        path: 'admin/asignaturas',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () =>
          import('./dashboard/admin/asignaturas-admin/asignaturas-admin-list').then(
            (m) => m.AsignaturasAdminList,
          ),
      },
      {
        path: 'admin/sesiones',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () =>
          import('./dashboard/admin/sesiones-admin/sesiones-admin-list').then(
            (m) => m.SesionesAdminList,
          ),
      },
      {
        path: 'admin/progresos',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () =>
          import('./dashboard/admin/progresos-admin/progresos-admin-list').then(
            (m) => m.ProgresosAdminList,
          ),
      },
      // ---------------- TUTOR ----------------
      {
        path: 'tutor/asignaturas',
        canActivate: [roleGuard],
        data: { roles: ['TUTOR'] },
        loadComponent: () =>
          import('./dashboard/tutor/mis-asignaturas/mis-asignaturas').then(
            (m) => m.MisAsignaturas,
          ),
      },
      {
        path: 'tutor/sesiones',
        canActivate: [roleGuard],
        data: { roles: ['TUTOR'] },
        loadComponent: () =>
          import('./dashboard/tutor/mis-sesiones-tutor/mis-sesiones-tutor').then(
            (m) => m.MisSesionesTutor,
          ),
      },
      {
        path: 'tutor/progreso',
        canActivate: [roleGuard],
        data: { roles: ['TUTOR'] },
        loadComponent: () =>
          import('./dashboard/tutor/progreso-estudiantes/progreso-estudiantes').then(
            (m) => m.ProgresoEstudiantes,
          ),
      },
      // ---------------- ESTUDIANTE ----------------
      {
        path: 'mi-perfil',
        loadComponent: () => import('./dashboard/compartido/mi-perfil/mi-perfil').then((m) => m.MiPerfil),
      },
      {
        path: 'estudiante/tutores',
        canActivate: [roleGuard],
        data: { roles: ['ESTUDIANTE'] },
        loadComponent: () =>
          import('./dashboard/compartido/buscar-tutores/buscar-tutores').then(
            (m) => m.BuscarTutores,
          ),
      },
      {
        path: 'estudiante/sesiones',
        canActivate: [roleGuard],
        data: { roles: ['ESTUDIANTE'] },
        loadComponent: () =>
          import('./dashboard/estudiante/mis-sesiones-estudiante/mis-sesiones-estudiante').then(
            (m) => m.MisSesionesEstudiante,
          ),
      },
      {
        path: 'estudiante/progreso',
        canActivate: [roleGuard],
        data: { roles: ['ESTUDIANTE'] },
        loadComponent: () =>
          import('./dashboard/estudiante/mi-progreso-estudiante/mi-progreso-estudiante').then(
            (m) => m.MiProgresoEstudiante,
          ),
      },
      // ---------------- PADRE ----------------
      {
        path: 'padre/hijos',
        canActivate: [roleGuard],
        data: { roles: ['PADRE'] },
        loadComponent: () => import('./dashboard/padre/mis-hijos/mis-hijos').then((m) => m.MisHijos),
      },
      {
        path: 'padre/tutores',
        canActivate: [roleGuard],
        data: { roles: ['PADRE'] },
        loadComponent: () =>
          import('./dashboard/compartido/buscar-tutores/buscar-tutores').then(
            (m) => m.BuscarTutores,
          ),
      },
      {
        path: 'padre/sesiones',
        canActivate: [roleGuard],
        data: { roles: ['PADRE'] },
        loadComponent: () =>
          import('./dashboard/padre/sesiones-hijos/sesiones-hijos').then((m) => m.SesionesHijos),
      },
      {
        path: 'padre/progreso',
        canActivate: [roleGuard],
        data: { roles: ['PADRE'] },
        loadComponent: () =>
          import('./dashboard/padre/progreso-hijos/progreso-hijos').then((m) => m.ProgresoHijos),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
