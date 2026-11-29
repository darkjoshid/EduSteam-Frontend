export interface UsuarioResponse {
  idUsuario: number;
  idRol: number;
  nombreRol: string;
  nombreUsuario: string;
  nombre: string;
  apellido: string;
  correoElectronico: string;
  estado: number;
}

export interface UsuarioRequest {
  idRol: number;
  nombreUsuario: string;
  contrasenia?: string | null;
  nombre: string;
  apellido: string;
  correoElectronico: string;
}
