export interface RolResponse {
  idRol: number;
  nombreRol: string;
  descripcionRol: string | null;
  estado: number;
}

export interface RolRequest {
  nombreRol: string;
  descripcionRol?: string | null;
}
