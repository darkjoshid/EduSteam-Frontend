import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AsignaturaRequest, AsignaturaResponse } from '../models/asignatura.model';

@Injectable({ providedIn: 'root' })
export class AsignaturaService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/asignaturas`;

  listar(): Observable<AsignaturaResponse[]> {
    return this.http.get<AsignaturaResponse[]>(this.base);
  }

  listarPorTutor(idTutor: number): Observable<AsignaturaResponse[]> {
    return this.http.get<AsignaturaResponse[]>(`${this.base}/tutor/${idTutor}`);
  }

  buscar(id: number): Observable<AsignaturaResponse> {
    return this.http.get<AsignaturaResponse>(`${this.base}/${id}`);
  }

  registrar(request: AsignaturaRequest): Observable<AsignaturaResponse> {
    return this.http.post<AsignaturaResponse>(this.base, request);
  }

  actualizar(id: number, request: AsignaturaRequest): Observable<AsignaturaResponse> {
    return this.http.put<AsignaturaResponse>(`${this.base}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
