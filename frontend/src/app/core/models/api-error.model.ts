export interface ApiErrorBody {
  timestamp?: string;
  estado?: number;
  mensaje?: string;
  path?: string;
  errores?: Record<string, string>;
}
