export const FastApiConfig = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  version: 'v1',
  endpoints: {
    auth: '/api/v1/auth',
    assistant: '/api/v1/assistant',
    assessments: '/api/v1/assessments',
    hazards: '/api/v1/hazards',
    knowledge: '/api/v1/knowledge',
    checklists: '/api/v1/checklists',
    supervisor: '/api/v1/supervisor',
    sync: '/api/v1/sync',
  },
} as const;

export type ApiEndpoints = typeof FastApiConfig.endpoints;

export async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 5000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/** Performs a typed JSON API request against the KaamIQ backend with timeout protection. */
export async function apiRequest<T>(
  endpointPath: string,
  options: RequestInit = {},
  timeoutMs = 5000
): Promise<T> {
  const response = await fetchWithTimeout(
    `${FastApiConfig.baseUrl}${endpointPath}`,
    {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    },
    timeoutMs
  );

  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`);
  }

  return (await response.json()) as T;
}
