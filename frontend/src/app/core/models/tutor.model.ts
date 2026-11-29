import { AsignaturaResumenResponse } from './asignatura.model';

export interface TutorResponse {
  idTutor: number;
  idUsuario: number;
  nombreTutor: string;
  biografia: string | null;
  aniosExperiencia: number;
  calificacion: number | null;
  estado: number;
  asignaturas: AsignaturaResumenResponse[];
}

export interface TutorRequest {
  idUsuario: number;
  biografia?: string | null;
  aniosExperiencia: number;
  calificacion?: number | null;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}
