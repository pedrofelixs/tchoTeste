// ─── Chave no localStorage ────────────────────────────────────────────────────
const TOKEN_KEY = 'tcho_token';

// ─── Payload decodificado do JWT ──────────────────────────────────────────────
export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  /** Valor do ClaimTypes.Role gerado pelo AuthService: "Voluntario" | "Admin" | "Ong" | "Empresa" */
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/role': string;
  exp: number;
  jti: string;
}

// ─── Salvar / Limpar / Ler ────────────────────────────────────────────────────

/** Persiste o token JWT no localStorage */
export const saveToken = (token: string): void =>
  localStorage.setItem(TOKEN_KEY, token);

/** Remove o token (logout) */
export const clearToken = (): void =>
  localStorage.removeItem(TOKEN_KEY);

/** Retorna o token bruto ou null se não existir */
export const getToken = (): string | null =>
  localStorage.getItem(TOKEN_KEY);

// ─── Decodificação ────────────────────────────────────────────────────────────

/**
 * Decodifica o payload do JWT sem biblioteca externa.
 * NÃO valida a assinatura — apenas lê os claims.
 * Retorna null se o token não existir ou estiver malformado.
 */
export const decodeToken = (): JwtPayload | null => {
  const token = getToken();
  if (!token) return null;

  try {
    const payloadBase64 = token.split('.')[1];
    const json = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
};

// ─── Verificações ─────────────────────────────────────────────────────────────

/**
 * Retorna true se o token existir e não estiver expirado.
 * Compara o campo `exp` (epoch em segundos) com o horário atual.
 */
export const isAuthenticated = (): boolean => {
  const payload = decodeToken();
  if (!payload) return false;
  return payload.exp * 1000 > Date.now();
};

/**
 * Retorna o role do usuário logado em minúsculo.
 * Exemplos: "voluntario" | "admin" | "ong" | "empresa" | null
 */
export const getUserRole = (): string | null => {
  const payload = decodeToken();
  if (!payload) return null;

  const role =
    payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

  return role ? role.toLowerCase() : null;
};

/**
 * Retorna o nome do usuário a partir do claim "name" do JWT (fallback rápido,
 * sem precisar bater na API).
 */
export const getUserName = (): string | null => {
  const payload = decodeToken();
  return payload?.name ?? null;
};
