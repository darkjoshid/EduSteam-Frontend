export interface ProgresoAcademicoResponse {
  idProgreso: number;
  idEstudiante: number;
  nombreEstudiante: string;
  idAsignatura: number;
  nombreAsignatura: string;
  calificacion: number;
  notasProgreso: string | null;
  estado: number;
}

export interface ProgresoAcademicoRequest {
  idEstudiante: number;
  idAsignatura: number;
  calificacion: number;
  notasProgreso?: string | null;
}
