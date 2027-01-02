const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000")
  .replace(/\/+$/, "");
const HAS_API_PREFIX = /\/api$/.test(API_URL);

function buildApiUrl(path) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const hasPathPrefix = normalizedPath === "/api" || normalizedPath.startsWith("/api/");

  if (HAS_API_PREFIX) {
    return `${API_URL}${hasPathPrefix ? normalizedPath.slice(4) : normalizedPath}`;
  }

  return `${API_URL}${hasPathPrefix ? normalizedPath : `/api${normalizedPath}`}`;
}

export async function api(path, { method = "GET", body } = {}) {
  let response;

  try {
    response = await fetch(buildApiUrl(path), {
      method,
      credentials: "include",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  let data;

  try {
    data = await response.json();
  } catch {
    // Response is not valid JSON
  }

  if (!response.ok) {
    const error = new Error(data?.message || "Something went wrong");
    error.status = response.status;
    throw error;
  }

  return data;
}
