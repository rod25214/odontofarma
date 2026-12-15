const UID_COOKIE = "of_uid";
const LEGACY_PREFIX = "odontofarma:";

export function getStorageScope(): string {
  if (typeof document === "undefined") return "anon";
  const match = document.cookie.match(/(?:^|;\s*)of_uid=([^;]+)/);
  const uid = match ? decodeURIComponent(match[1]) : "";
  return /^[A-Za-z0-9_-]{1,128}$/.test(uid) ? uid : "anon";
}

export function scopedKey(base: string, scope = getStorageScope()): string {
  return `${LEGACY_PREFIX}${scope}:${base}`;
}

/**
 * Move valores antigos (sem dono) para o perfil que está acessando agora.
 * A chave antiga é removida para não vazar para outro perfil.
 */
export function migrateLegacyKey(base: string, scope = getStorageScope()): void {
  if (typeof window === "undefined") return;
  const legacy = `${LEGACY_PREFIX}${base}`;
  const target = scopedKey(base, scope);
  try {
    const value = window.localStorage.getItem(legacy);
    if (value === null) return;
    if (window.localStorage.getItem(target) === null) {
      window.localStorage.setItem(target, value);
    }
    window.localStorage.removeItem(legacy);
  } catch {
    // ignore storage errors
  }
}
