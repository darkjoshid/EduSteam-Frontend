export type EstadoSesion = 'PROGRAMADA' | 'CONFIRMADA' | 'COMPLETADA' | 'CANCELADA';

export interface SesionTutoriaResponse {
  idSesion: number;
  idTutor: number;
  nombreTutor: string;
  idEstudiante: number;
  nombreEstudiante: string;
  idAsignatura: number;
  nombreAsignatura: string;
  fechaSesion: string;
  horaInicio: string;
  horaFin: string;
  observaciones: string | null;
  estado: number;
  estadoSesion: EstadoSesion;
}

export interface SesionTutoriaRequest {
  idTutor: number;
  idEstudiante: number;
  idAsignatura: number;
  fechaSesion: string;
  horaInicio: string;
  horaFin: string;
  observaciones?: string | null;
  estadoSesion?: EstadoSesion;
}

export interface EstadoSesionRequest {
  estadoSesion: EstadoSesion;
}
