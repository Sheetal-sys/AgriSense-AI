const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

function apiUrl(path: string) {
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}

function reportApiFallback(path: string, error: unknown) {
  if (import.meta.env.DEV) {
    console.warn(`[AgriSense API] Falling back for ${path}:`, error);
  }
}

export async function getJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(apiUrl(path));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch (error) {
    reportApiFallback(path, error);
    return fallback;
  }
}

export async function postJson<TBody, TResp>(path: string, body: TBody, fallback: TResp): Promise<TResp> {
  try {
    const res = await fetch(apiUrl(path), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as TResp;
  } catch (error) {
    reportApiFallback(path, error);
    return fallback;
  }
}
