import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AsignaturaResponse } from '../models/asignatura.model';
import { PageResponse, TutorRequest, TutorResponse } from '../models/tutor.model';

@Injectable({ providedIn: 'root' })
export class TutorService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/tutores`;

  listar(): Observable<TutorResponse[]> {
    return this.http.get<TutorResponse[]>(this.base);
  }

  listarPaginado(page: number, size: number): Observable<PageResponse<TutorResponse>> {
    return this.http.get<PageResponse<TutorResponse>>(`${this.base}/paginado`, {
      params: { page, size },
    });
  }

  buscarCatalogo(materia?: string, nivel?: number): Observable<TutorResponse[]> {
    const params: Record<string, string | number> = {};
    if (materia) params['materia'] = materia;
    if (nivel) params['nivel'] = nivel;
    return this.http.get<TutorResponse[]>(`${this.base}/buscar`, { params });
  }

  buscar(id: number): Observable<TutorResponse> {
    return this.http.get<TutorResponse>(`${this.base}/${id}`);
  }

  asignaturas(id: number): Observable<AsignaturaResponse[]> {
    return this.http.get<AsignaturaResponse[]>(`${this.base}/${id}/asignaturas`);
  }

  registrar(request: TutorRequest): Observable<TutorResponse> {
    return this.http.post<TutorResponse>(this.base, request);
  }

  actualizar(id: number, request: TutorRequest): Observable<TutorResponse> {
    return this.http.put<TutorResponse>(`${this.base}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
