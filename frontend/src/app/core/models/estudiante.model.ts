export interface EstudianteResponse {
  idEstudiante: number;
  idPadre: number | null;
  nombrePadre: string | null;
  idUsuario: number;
  nombreEstudiante: string;
  nivelEscolar: number;
  escuela: string | null;
  edad: number;
  estado: number;
}

export interface EstudianteRequest {
  idPadre?: number | null;
  idUsuario: number;
  nivelEscolar: number;
  escuela?: string | null;
  edad: number;
}
