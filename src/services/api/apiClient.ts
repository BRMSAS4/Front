// src/services/apiClient.ts

const BASE_URL = 'http://209.97.151.222:8003/api/v1';

function getToken() {
  return localStorage.getItem('accessToken');
}

async function request(endpoint: string, method = 'GET', data?: any) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  };

  const options: RequestInit = {
    method,
    headers,
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const responseData = await response.json();

    if (!response.ok) {
      throw responseData;
    }

    return { success: true, data: responseData };
  } catch (error: any) {
    return {
      success: false,
      error: error?.error || 'Erro na requisição',
      detail: error,
    };
  }
}

// Exportando métodos padrão
export const apiClient = {
  get: (endpoint: string, p0?: { params: { empresa: string; filial: string; }; }) => request(endpoint, 'GET'),
  post: (endpoint: string, data?: any, p0?: {
  headers: {
    'Content-Type': string; Authorization //159.65.242.223:8003/api/v1';
      : string;
  };
}) => request(endpoint, 'POST', data),
  patch: (endpoint: string, data?: any) => request(endpoint, 'PATCH', data),
  delete: (endpoint: string, data?: any) => request(endpoint, 'DELETE', data),
};