import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProgresoAcademicoRequest, ProgresoAcademicoResponse } from '../models/progreso.model';

@Injectable({ providedIn: 'root' })
export class ProgresoService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/progresos-academicos`;

  listar(): Observable<ProgresoAcademicoResponse[]> {
    return this.http.get<ProgresoAcademicoResponse[]>(this.base);
  }

  porEstudiante(idEstudiante: number): Observable<ProgresoAcademicoResponse[]> {
    return this.http.get<ProgresoAcademicoResponse[]>(`${this.base}/estudiante/${idEstudiante}`);
  }

  buscar(id: number): Observable<ProgresoAcademicoResponse> {
    return this.http.get<ProgresoAcademicoResponse>(`${this.base}/${id}`);
  }

  registrar(request: ProgresoAcademicoRequest): Observable<ProgresoAcademicoResponse> {
    return this.http.post<ProgresoAcademicoResponse>(this.base, request);
  }

  actualizar(id: number, request: ProgresoAcademicoRequest): Observable<ProgresoAcademicoResponse> {
    return this.http.put<ProgresoAcademicoResponse>(`${this.base}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
