const DEFAULT_CLOUD_RUN_API_BASE = 'https://future-traffic-ai-398573453491.asia-southeast1.run.app';

function getConfiguredApiBase(): string {
  const envBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  return envBase;
}

export function resolveApiUrl(path: string, useCloudRunFallback = false): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const envBase = getConfiguredApiBase();
  if (envBase) {
    return `${envBase}${normalizedPath}`;
  }
  if (useCloudRunFallback) {
    return `${DEFAULT_CLOUD_RUN_API_BASE}${normalizedPath}`;
  }
  return normalizedPath;
}

function shouldFallbackToCloudRun(response: Response): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  const isRemoteStaticHost = host.endsWith('.vercel.app') || host.endsWith('.netlify.app') || host.endsWith('.pages.dev');
  if (!isRemoteStaticHost) return false;
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  return response.status === 404 || response.status === 405 || contentType.includes('text/html');
}

export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const envBase = getConfiguredApiBase();
  if (envBase) {
    return fetch(`${envBase}${path.startsWith('/') ? path : `/${path}`}`, init);
  }

  try {
    const res = await fetch(resolveApiUrl(path, false), init);
    if (shouldFallbackToCloudRun(res)) {
      return await fetch(resolveApiUrl(path, true), init);
    }
    return res;
  } catch (err) {
    if (typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app')) {
      return fetch(resolveApiUrl(path, true), init);
    }
    throw err;
  }
}
