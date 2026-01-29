/**
 * Utilitários para gerenciamento de autenticação
 */

const TOKEN_KEY = "auth_token";

/**
 * Obtém o token JWT do localStorage
 */
export function getToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Salva o token JWT no localStorage
 */
export function setToken(token: string): void {
  if (typeof window === "undefined") {
    return;
  }
  localStorage.setItem(TOKEN_KEY, token);
}

/**
 * Remove o token JWT do localStorage
 */
export function clearToken(): void {
  if (typeof window === "undefined") {
    return;
  }
  localStorage.removeItem(TOKEN_KEY);
}

/**
 * Verifica se o usuário está autenticado (possui token)
 */
export function isAuthenticated(): boolean {
  return getToken() !== null;
}

