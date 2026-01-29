/**
 * Cliente HTTP para comunicação com a API backend (praxis-orm.onrender.com)
 */

const API_BASE_URL =
  (import.meta.env.VITE_API_URL || "https://praxis-orm.onrender.com").replace(
    /\/$/,
    ""
  );

export interface ApiError {
  error: string;
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${path}`;

  const config: RequestInit = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  };

  let response: Response;
  try {
    response = await fetch(url, config);
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Erro de rede";
    const isNetwork =
      /failed to fetch|networkerror|load failed|cors|refused/i.test(msg);
    throw new Error(
      isNetwork
        ? "Não foi possível conectar ao servidor. Verifique sua conexão e se a API está online."
        : msg
    );
  }

  if (!response.ok) {
    let errorMessage = `Erro ${response.status}: ${response.statusText}`;
    try {
      const data: ApiError = await response.json();
      errorMessage = data.error ?? errorMessage;
    } catch {
      const text = await response.text().catch(() => "");
      if (text) errorMessage = `${errorMessage} - ${text.slice(0, 80)}`;
    }
    if (response.status === 401) errorMessage = "Não autorizado. Faça login novamente.";
    if (response.status === 403) errorMessage = "Acesso negado.";
    if (response.status === 404) errorMessage = "Recurso não encontrado.";
    if (response.status >= 500) errorMessage = "Erro no servidor. Tente novamente.";
    throw new Error(errorMessage);
  }

  if (response.status === 204) return null as T;
  return response.json();
}

/**
 * Requisição pública (login, registro, etc.)
 */
export function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  return request<T>(endpoint, options);
}

/**
 * Requisição autenticada (inclui token JWT)
 */
export async function authenticatedRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
  if (!token) throw new Error("Token de autenticação não encontrado");

  return request<T>(endpoint, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...options?.headers,
    },
  });
}
