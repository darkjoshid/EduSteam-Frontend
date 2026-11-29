export interface AsignaturaResponse {
  idAsignatura: number;
  idTutor: number;
  nombreTutor: string;
  nombre: string;
  descripcion: string | null;
  nivel: number;
  estado: number;
}

export interface AsignaturaResumenResponse {
  idAsignatura: number;
  nombre: string;
  nivel: number;
}

export interface AsignaturaRequest {
  idTutor: number;
  nombre: string;
  descripcion?: string | null;
  nivel: number;
}
