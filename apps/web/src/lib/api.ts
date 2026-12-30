const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? (process.env.NODE_ENV === "development" ? "http://localhost:4000/api" : "")).replace(/\/$/, "");

type ApiError = { message?: string | string[] };

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {\n  if (!API_BASE_URL) throw new Error("Public API is not configured for this deployment");
  const response = await fetch(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init.headers },
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({})) as ApiError;
    const message = Array.isArray(payload.message) ? payload.message.join("، ") : payload.message;
    throw new Error(message || `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}
