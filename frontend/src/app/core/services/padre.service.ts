import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PadreRequest, PadreResponse } from '../models/padre.model';

@Injectable({ providedIn: 'root' })
export class PadreService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/padres`;

  listar(): Observable<PadreResponse[]> {
    return this.http.get<PadreResponse[]>(this.base);
  }

  buscar(id: number): Observable<PadreResponse> {
    return this.http.get<PadreResponse>(`${this.base}/${id}`);
  }

  registrar(request: PadreRequest): Observable<PadreResponse> {
    return this.http.post<PadreResponse>(this.base, request);
  }

  actualizar(id: number, request: PadreRequest): Observable<PadreResponse> {
    return this.http.put<PadreResponse>(`${this.base}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
