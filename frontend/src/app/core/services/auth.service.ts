import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  LoginRequest,
  LoginResponse,
  MeResponse,
  RegisterRequest,
  RolNombre,
  SesionUsuario,
} from '../models/auth.model';

const TOKEN_KEY = 'edusteam_token';
const USER_KEY = 'edusteam_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private base = `${environment.apiUrl}/auth`;

  private usuarioSignal = signal<SesionUsuario | null>(this.leerUsuarioAlmacenado());

  readonly usuario = this.usuarioSignal.asReadonly();
  readonly estaAutenticado = computed(() => !!this.usuarioSignal());
  readonly rol = computed<RolNombre | null>(() => this.usuarioSignal()?.nombreRol ?? null);

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.base}/login`, request).pipe(
      tap((resp) => this.guardarSesion(resp)),
    );
  }

  register(request: RegisterRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.base}/register`, request).pipe(
      tap((resp) => this.guardarSesion(resp)),
    );
  }

  me(): Observable<MeResponse> {
    return this.http.get<MeResponse>(`${this.base}/me`).pipe(
      tap((resp) => this.usuarioSignal.set(resp)),
    );
  }

  /** Llamado al iniciar la aplicación para validar el token guardado. */
  restaurarSesion(): Observable<unknown> {
    if (!this.token) {
      return of(null);
    }
    return this.me().pipe(
      catchError(() => {
        this.limpiarSesion();
        return of(null);
      }),
    );
  }

  actualizarDatosLocales(datos: { nombreUsuario: string; nombreCompleto: string; correoElectronico: string }): void {
    const actual = this.usuarioSignal();
    if (!actual) return;
    const actualizado = { ...actual, ...datos };
    localStorage.setItem(USER_KEY, JSON.stringify(actualizado));
    this.usuarioSignal.set(actualizado);
  }

  logout(): void {
    this.limpiarSesion();
    this.router.navigateByUrl('/');
  }

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private guardarSesion(resp: LoginResponse): void {
    localStorage.setItem(TOKEN_KEY, resp.token);
    const usuario: SesionUsuario = {
      idUsuario: resp.idUsuario,
      nombreUsuario: resp.nombreUsuario,
      nombreCompleto: resp.nombreCompleto,
      correoElectronico: resp.correoElectronico,
      idRol: resp.idRol,
      nombreRol: resp.nombreRol,
      idEstudiante: resp.idEstudiante,
      idTutor: resp.idTutor,
      idPadre: resp.idPadre,
    };
    localStorage.setItem(USER_KEY, JSON.stringify(usuario));
    this.usuarioSignal.set(usuario);
  }

  private limpiarSesion(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.usuarioSignal.set(null);
  }

  private leerUsuarioAlmacenado(): SesionUsuario | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as SesionUsuario;
    } catch {
      return null;
    }
  }
}
