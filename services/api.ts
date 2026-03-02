import { toast } from 'sonner';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  try {
    const res = await fetch(path, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });

    if (!res.ok) {
      const error = await res
        .json()
        .catch(() => ({ message: "Error desconocido" }));
      
      const errorMessage = error.message || "Error del servidor";
      
      // Handle specific HTTP status codes with appropriate toasts
      if (res.status === 401) {
        toast.error('Sesión expirada. Redirigiendo al login...', { duration: 5000 });
        setTimeout(() => {
          window.location.href = '/signin';
        }, 1500);
      } else if (res.status === 403) {
        toast.error('No tienes permisos para esta acción', { duration: 5000 });
      } else if (res.status === 409) {
        toast.error('Ya existe una configuración para este servidor', { duration: 5000 });
      } else if (res.status === 503) {
        toast.error('Netcup no está conectado', { duration: 5000 });
      }
      
      throw new ApiError(res.status, errorMessage);
    }

    return res.json();
  } catch (error) {
    // Handle network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      toast.error('Error de conexión. Verifica tu internet.', { duration: 5000 });
      throw new ApiError(0, 'Error de conexión');
    }
    throw error;
  }
}

export const api = {
  get: <T>(path: string) => fetchApi<T>(path),
  post: <T>(path: string, data?: unknown) =>
    fetchApi<T>(path, { method: "POST", body: JSON.stringify(data) }),
  patch: <T>(path: string, data?: unknown) =>
    fetchApi<T>(path, { method: "PATCH", body: JSON.stringify(data) }),
  delete: <T>(path: string) => fetchApi<T>(path, { method: "DELETE" }),
};
