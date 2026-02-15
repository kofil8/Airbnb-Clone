export const cn = (...parts: Array<string | undefined>) => parts.filter(Boolean).join(' ');

export const apiFetch = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  const response = await fetch(`${base}${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) }, cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return response.json() as Promise<T>;
};
