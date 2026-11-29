import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CuentaRequest, CuentaResponse } from '../models/cuenta.model';

@Injectable({ providedIn: 'root' })
export class CuentaService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/cuentas`;

  listar(): Observable<CuentaResponse[]> {
    return this.http.get<CuentaResponse[]>(this.base);
  }

  buscar(id: number): Observable<CuentaResponse> {
    return this.http.get<CuentaResponse>(`${this.base}/${id}`);
  }

  registrar(request: CuentaRequest): Observable<CuentaResponse> {
    return this.http.post<CuentaResponse>(this.base, request);
  }

  actualizar(id: number, request: CuentaRequest): Observable<CuentaResponse> {
    return this.http.put<CuentaResponse>(`${this.base}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
