export async function apiGet<T>(url: string): Promise<T | null> {
    
  try {
    const token = localStorage.getItem("accessToken");

    const res = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });

    if (!res.ok) {
      if (res.status === 401) {
        console.warn("Não autorizado. Token inválido ou expirado.");
      } else {
        console.warn(`Erro na requisição: ${res.status}`);
      }
      return null;
    }
    
    const text = await res.text();
    if (!text) return null;

    return JSON.parse(text) as T;
  } catch (error) {
    console.error("Erro no GET:", error);
    return null;
  }
}
