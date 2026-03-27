import { getAuthToken } from './authToken';

export type AuthSessionMode = 'cloud' | 'offline';

const AUTH_SESSION_MODE_KEY = 'futureide_auth_mode';

export function setAuthSessionMode(mode: AuthSessionMode | null) {
  if (typeof localStorage === 'undefined') return;
  if (mode) {
    localStorage.setItem(AUTH_SESSION_MODE_KEY, mode);
    return;
  }
  localStorage.removeItem(AUTH_SESSION_MODE_KEY);
}

export function getAuthSessionMode(): AuthSessionMode | null {
  if (typeof localStorage === 'undefined') return null;
  const value = localStorage.getItem(AUTH_SESSION_MODE_KEY);
  return value === 'cloud' || value === 'offline' ? value : null;
}

export function isLocalDevHost() {
  if (typeof window === 'undefined') return false;
  return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
}

export function canUseLocalCourseFallback() {
  return isLocalDevHost() || getAuthSessionMode() === 'offline';
}

export function hasCloudAuthSession() {
  return Boolean(getAuthToken()) && getAuthSessionMode() !== 'offline';
}
