export type RolNombre = 'ADMIN' | 'TUTOR' | 'PADRE' | 'ESTUDIANTE';

export interface LoginRequest {
  nombreUsuario: string;
  contrasenia: string;
}

export interface RegisterRequest {
  nombreUsuario: string;
  contrasenia: string;
  nombre: string;
  apellido: string;
  correoElectronico: string;
  rol: 'ESTUDIANTE' | 'TUTOR' | 'PADRE';
  // perfil tutor
  biografia?: string;
  aniosExperiencia?: number;
  calificacion?: number;
  // perfil estudiante
  nivelEscolar?: number;
  escuela?: string;
  edad?: number;
  idPadre?: number;
  // perfil padre
  direccion?: string;
  contactoEmergencia?: string;
  relacionConEstudiante?: string;
}

export interface LoginResponse {
  token: string;
  tipo: string;
  idUsuario: number;
  nombreUsuario: string;
  nombreCompleto: string;
  correoElectronico: string;
  idRol: number;
  nombreRol: RolNombre;
  idEstudiante: number | null;
  idTutor: number | null;
  idPadre: number | null;
}

export interface MeResponse {
  idUsuario: number;
  nombreUsuario: string;
  nombreCompleto: string;
  correoElectronico: string;
  idRol: number;
  nombreRol: RolNombre;
  idEstudiante: number | null;
  idTutor: number | null;
  idPadre: number | null;
  estado: number;
}

export interface SesionUsuario {
  idUsuario: number;
  nombreUsuario: string;
  nombreCompleto: string;
  correoElectronico: string;
  idRol: number;
  nombreRol: RolNombre;
  idEstudiante: number | null;
  idTutor: number | null;
  idPadre: number | null;
}
