export interface CuentaResponse {
  idCuenta: number;
  idUsuario: number;
  nombreUsuario: string;
  nombreCuenta: string;
  fechaRegistroCuenta: string;
  estado: number;
}

export interface CuentaRequest {
  idUsuario: number;
  nombreCuenta: string;
}
