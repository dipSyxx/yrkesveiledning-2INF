export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function api<T = void>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(body.error || 'Noe gikk galt. Prøv igjen.', response.status);
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

export function post(data: object): RequestInit {
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  };
}

export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : 'Kunne ikke koble til. Prøv igjen.';
}
