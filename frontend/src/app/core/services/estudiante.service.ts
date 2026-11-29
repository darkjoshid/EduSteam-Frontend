import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { EstudianteRequest, EstudianteResponse } from '../models/estudiante.model';

@Injectable({ providedIn: 'root' })
export class EstudianteService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/estudiantes`;

  listar(): Observable<EstudianteResponse[]> {
    return this.http.get<EstudianteResponse[]>(this.base);
  }

  buscar(id: number): Observable<EstudianteResponse> {
    return this.http.get<EstudianteResponse>(`${this.base}/${id}`);
  }

  listarPorPadre(idPadre: number): Observable<EstudianteResponse[]> {
    return this.http.get<EstudianteResponse[]>(`${this.base}/padre/${idPadre}`);
  }

  registrar(request: EstudianteRequest): Observable<EstudianteResponse> {
    return this.http.post<EstudianteResponse>(this.base, request);
  }

  actualizar(id: number, request: EstudianteRequest): Observable<EstudianteResponse> {
    return this.http.put<EstudianteResponse>(`${this.base}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
