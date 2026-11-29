import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuditoriaResponse } from '../models/auditoria.model';

@Injectable({ providedIn: 'root' })
export class AuditoriaService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/auditorias`;

  listar(): Observable<AuditoriaResponse[]> {
    return this.http.get<AuditoriaResponse[]>(this.base);
  }

  buscar(id: number): Observable<AuditoriaResponse> {
    return this.http.get<AuditoriaResponse>(`${this.base}/${id}`);
  }
}
