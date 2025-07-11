'use client';
import { useState } from "react";
import { useRouter } from "next/navigation";
export function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const exp = payload.exp * 1000; // exp em milissegundos
    return Date.now() > exp;
  } catch {
    return true; // Se der erro, considera expirado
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
    const response = await fetch("http://159.65.242.223:8003/api/v1/refresh/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh: refreshToken }),
    });

    const data = await response.json();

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
