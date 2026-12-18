const REDIRECT_PENDING_KEY = 'aicn_google_redirect_pending';
const REDIRECT_PENDING_TTL_MS = 5 * 60 * 1000;

export function isEmbeddedPreview(win?: { self: unknown; top: unknown }): boolean {
  const target = win ?? (typeof window !== 'undefined' ? window : undefined);
  if (!target) return false;
  try {
    return target.self !== target.top;
  } catch {
    return true;
  }
}

export function getCurrentHostname(loc?: Pick<Location, 'hostname'>): string {
  const target = loc ?? (typeof window !== 'undefined' ? window.location : undefined);
  return target?.hostname?.trim() || '';
}

export function getFullBrowserAuthUrl(loc?: Pick<Location, 'origin'>): string {
  const target = loc ?? (typeof window !== 'undefined' ? window.location : undefined);
  if (!target?.origin) return '/auth';
  return `${target.origin}/auth`;
}

export function markGoogleRedirectPending(now = Date.now()): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(REDIRECT_PENDING_KEY, String(now));
  } catch {
    // Ignore storage access failure in restricted private browsing modes
  }
}

export function hasGoogleRedirectPending(now = Date.now()): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.sessionStorage.getItem(REDIRECT_PENDING_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    if (!Number.isFinite(ts) || now - ts > REDIRECT_PENDING_TTL_MS) {
      window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function clearGoogleRedirectPending(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
  } catch {
    // Ignore storage errors
  }
}
