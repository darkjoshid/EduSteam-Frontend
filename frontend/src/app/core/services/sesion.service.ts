import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  EstadoSesion,
  SesionTutoriaRequest,
  SesionTutoriaResponse,
} from '../models/sesion.model';

@Injectable({ providedIn: 'root' })
export class SesionService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/sesiones-tutoria`;

  listar(): Observable<SesionTutoriaResponse[]> {
    return this.http.get<SesionTutoriaResponse[]>(this.base);
  }

  mias(): Observable<SesionTutoriaResponse[]> {
    return this.http.get<SesionTutoriaResponse[]>(`${this.base}/mias`);
  }

  porEstudiante(idEstudiante: number): Observable<SesionTutoriaResponse[]> {
    return this.http.get<SesionTutoriaResponse[]>(`${this.base}/estudiante/${idEstudiante}`);
  }

  disponibilidadTutor(idTutor: number): Observable<{ fechaSesion: string; horaInicio: string; horaFin: string }[]> {
    return this.http.get<{ fechaSesion: string; horaInicio: string; horaFin: string }[]>(`${this.base}/disponibilidad/tutor/${idTutor}`);
  }

  porTutor(idTutor: number): Observable<SesionTutoriaResponse[]> {
    return this.http.get<SesionTutoriaResponse[]>(`${this.base}/tutor/${idTutor}`);
  }

  porPadre(idPadre: number): Observable<SesionTutoriaResponse[]> {
    return this.http.get<SesionTutoriaResponse[]>(`${this.base}/padre/${idPadre}`);
  }

  buscar(id: number): Observable<SesionTutoriaResponse> {
    return this.http.get<SesionTutoriaResponse>(`${this.base}/${id}`);
  }

  registrar(request: SesionTutoriaRequest): Observable<SesionTutoriaResponse> {
    return this.http.post<SesionTutoriaResponse>(this.base, request);
  }

  actualizar(id: number, request: SesionTutoriaRequest): Observable<SesionTutoriaResponse> {
    return this.http.put<SesionTutoriaResponse>(`${this.base}/${id}`, request);
  }

  cambiarEstado(id: number, estadoSesion: EstadoSesion): Observable<SesionTutoriaResponse> {
    return this.http.patch<SesionTutoriaResponse>(`${this.base}/${id}/estado`, { estadoSesion });
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
