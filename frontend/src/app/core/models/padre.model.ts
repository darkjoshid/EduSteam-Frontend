export interface PadreResponse {
  idPadre: number;
  idUsuario: number;
  nombrePadre: string;
  direccion: string | null;
  contactoEmergencia: string | null;
  relacionConEstudiante: string | null;
  estado: number;
}

export interface PadreRequest {
  idUsuario: number;
  direccion?: string | null;
  contactoEmergencia?: string | null;
  relacionConEstudiante?: string | null;
}
