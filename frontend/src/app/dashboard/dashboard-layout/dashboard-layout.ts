import { TitleCasePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../core/services/auth.service';

interface ItemMenu {
  etiqueta: string;
  ruta: string;
  icono: string;
}

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [
    TitleCasePipe,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    MatIconModule,
    MatListModule,
    MatMenuModule,
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatDividerModule,
  ],
  templateUrl: './dashboard-layout.html',
  styleUrl: './dashboard-layout.css',
})
export class DashboardLayout {
  auth = inject(AuthService);
  sidenavAbierto = signal(true);

  menus: Record<string, ItemMenu[]> = {
    ADMIN: [
      { etiqueta: 'Usuarios', ruta: '/dashboard/admin/usuarios', icono: 'group' },
      { etiqueta: 'Roles', ruta: '/dashboard/admin/roles', icono: 'admin_panel_settings' },
      { etiqueta: 'Cuentas', ruta: '/dashboard/admin/cuentas', icono: 'account_balance_wallet' },
      { etiqueta: 'Tutores', ruta: '/dashboard/admin/tutores', icono: 'menu_book' },
      { etiqueta: 'Padres', ruta: '/dashboard/admin/padres', icono: 'family_restroom' },
      { etiqueta: 'Estudiantes', ruta: '/dashboard/admin/estudiantes', icono: 'school' },
      { etiqueta: 'Asignaturas', ruta: '/dashboard/admin/asignaturas', icono: 'auto_stories' },
      { etiqueta: 'Sesiones', ruta: '/dashboard/admin/sesiones', icono: 'event' },
      { etiqueta: 'Progreso académico', ruta: '/dashboard/admin/progresos', icono: 'trending_up' },
      { etiqueta: 'Auditoría', ruta: '/dashboard/admin/auditoria', icono: 'fact_check' },
    ],
    TUTOR: [
      { etiqueta: 'Mis asignaturas', ruta: '/dashboard/tutor/asignaturas', icono: 'auto_stories' },
      { etiqueta: 'Mis sesiones', ruta: '/dashboard/tutor/sesiones', icono: 'event' },
      { etiqueta: 'Progreso de estudiantes', ruta: '/dashboard/tutor/progreso', icono: 'trending_up' },
    ],
    ESTUDIANTE: [
      { etiqueta: 'Buscar tutores', ruta: '/dashboard/estudiante/tutores', icono: 'search' },
      { etiqueta: 'Mis sesiones', ruta: '/dashboard/estudiante/sesiones', icono: 'event' },
      { etiqueta: 'Mi progreso', ruta: '/dashboard/estudiante/progreso', icono: 'trending_up' },
    ],
    PADRE: [
      { etiqueta: 'Mis hijos', ruta: '/dashboard/padre/hijos', icono: 'family_restroom' },
      { etiqueta: 'Buscar tutores', ruta: '/dashboard/padre/tutores', icono: 'search' },
      { etiqueta: 'Sesiones', ruta: '/dashboard/padre/sesiones', icono: 'event' },
      { etiqueta: 'Progreso académico', ruta: '/dashboard/padre/progreso', icono: 'trending_up' },
    ],
  };

  itemsMenu = computed<ItemMenu[]>(() => {
    const rol = this.auth.rol();
    return rol ? this.menus[rol] ?? [] : [];
  });

  cerrarSesion(): void {
    this.auth.logout();
  }
}
