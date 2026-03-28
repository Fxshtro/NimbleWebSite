function getApiBaseUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/$/, "");
  }
  if (typeof window !== "undefined") {
    return "/api";
  }
  const internal = (
    process.env.BACKEND_INTERNAL_URL || "http://127.0.0.1:8000"
  ).replace(/\/$/, "");
  return `${internal}/api`;
}

export interface ApiError {
  message: string;
  detail?: string | Record<string, string[]>;
}

export class ApiClient {
  private readonly overrideBase?: string;

  constructor(baseURL?: string) {
    this.overrideBase = baseURL?.trim()
      ? baseURL.replace(/\/$/, "")
      : undefined;
  }

  private resolveBase(): string {
    return this.overrideBase ?? getApiBaseUrl();
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    data?: unknown
  ): Promise<T> {
    const url = `${this.resolveBase()}${endpoint}`;
    const accessToken = typeof window !== 'undefined' 
      ? localStorage.getItem('access_token') 
      : null;

    const isFormData = data instanceof FormData || (data && typeof data === 'object' && data.constructor?.name === 'FormData');
    const headers = new Headers();

    if (!isFormData) {
      headers.set('Content-Type', 'application/json');
    }

    if (options.headers) {
      new Headers(options.headers).forEach((value, key) => {
        if (!(isFormData && key.toLowerCase() === 'content-type')) {
          headers.set(key, value);
        }
      });
    }

    if (accessToken) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }

    let body: BodyInit | undefined;
    if (data) {
      if (isFormData) {
        body = data as FormData;
      } else {
        body = JSON.stringify(data);
      }
    } else if (options.body) {
      body = options.body;
    }

    try {
      const response = await fetch(url, {
        ...options,
        method: options.method || "GET",
        headers,
        body,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const error: ApiError = {
          message: typeof data.detail === 'string' ? data.detail : data.message || 'Произошла ошибка',
          detail: data,
        };
        if (data && typeof data === 'object') {
          Object.assign(error, data);
        }
        throw error;
      }

      return data;
    } catch (error) {
      if (
        error !== null &&
        typeof error === "object" &&
        "message" in error &&
        !(error instanceof Error)
      ) {
        throw error as ApiError;
      }
      if (error instanceof Error) {
        const msg = error.message.toLowerCase();
        if (
          msg.includes("failed to fetch") ||
          msg.includes("networkerror") ||
          error.name === "TypeError"
        ) {
          throw {
            message:
              "Не удалось связаться с сервером. Проверьте, что API запущен и доступен.",
          } as ApiError;
        }
        throw error;
      }
      throw {
        message: "Ошибка сети. Проверьте подключение к интернету.",
      } as ApiError;
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: unknown, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      ...options,
    }, data);
  }

  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
    }, data);
  }

  async patch<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
    }, data);
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();

