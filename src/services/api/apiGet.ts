export async function apiGet<T>(url: string): Promise<T | null> {
  try {
    if (typeof window === "undefined") {
      console.error("apiGet foi chamado fora do ambiente do navegador.");
      return null;
    }

    const token = localStorage.getItem("accessToken");

    try {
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

      const contentType = res.headers.get("Content-Type");
      if (contentType && contentType.includes("application/json")) {
        return (await res.json()) as T;
      } else {
        console.error("Resposta não é JSON:", await res.text());
        return null;
      }
    } catch (fetchError) {
      console.error("Erro ao executar o fetch:", fetchError);
      return null;
    }
  } catch (error) {
    console.error("Erro inesperado no GET:", error);
    return null;
  }
}
