import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RolRequest, RolResponse } from '../models/rol.model';

@Injectable({ providedIn: 'root' })
export class RolService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/roles`;

  listar(): Observable<RolResponse[]> {
    return this.http.get<RolResponse[]>(this.base);
  }

  buscar(id: number): Observable<RolResponse> {
    return this.http.get<RolResponse>(`${this.base}/${id}`);
  }

  registrar(request: RolRequest): Observable<RolResponse> {
    return this.http.post<RolResponse>(this.base, request);
  }

  actualizar(id: number, request: RolRequest): Observable<RolResponse> {
    return this.http.put<RolResponse>(`${this.base}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
