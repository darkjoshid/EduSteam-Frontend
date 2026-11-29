export interface AuditoriaResponse {
  idAuditoria: number;
  metodo: string | null;
  entidad: string | null;
  idEntidad: number | null;
  idUsuarioRegistro: number;
  usuarioRegistro: string;
  fechaRegistro: string;
  idUsuarioEditar: number | null;
  usuarioEditar: string | null;
  fechaEditar: string | null;
  idUsuarioEliminar: number | null;
  usuarioEliminar: string | null;
  fechaEliminar: string | null;
  estado: number;
}
