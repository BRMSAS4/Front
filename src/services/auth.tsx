"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const exp = payload.exp * 1000; // exp em milissegundos
    return Date.now() > exp;
  } catch {
    return true; // Se der erro, expirado
  }
}

export async function refreshTokenIfNeeded(): Promise<string | null> {
  const accessToken = localStorage.getItem("accessToken");
  const refreshToken = localStorage.getItem("refreshToken");

  if (!accessToken || !refreshToken) return null;

  if (!isTokenExpired(accessToken)) {
    return accessToken;
  }

  try {
    const response = await fetch("http://209.97.151.222:8003/api/v1/refresh/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh: refreshToken }),
    });

    console.log("Status da resposta:", response.status);
    console.log("Cabeçalhos da resposta:", response.headers);

    if (response.status >= 300 && response.status < 400) {
      console.error("Redirecionamento detectado. Verifique a URL do endpoint.");
      localStorage.clear();
      return null;
    }

    if (response.status >= 400) {
      console.error("Erro no servidor. Corpo da resposta:", await response.text());
      localStorage.clear();
      return null;
    }

    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      console.error("Resposta inesperada do servidor:", await response.text());
      localStorage.clear();
      return null;
    }

    const data = await response.json();
    console.log("Dados recebidos:", data);

    if (response.ok && data.access) {
      localStorage.setItem("accessToken", data.access);
      localStorage.setItem("loginTimestamp", Date.now().toString());
      return data.access;
    } else {
      localStorage.clear();
      return null;
    }
  } catch (error) {
    console.error("Erro ao tentar renovar o token:", error);
    localStorage.clear();
    return null;
  }
}
