/**
 * Light and dark themes (D-039). The choice is Light, Dark, or System (the default), kept in this
 * browser only. The page shows `data-theme="light"` or `"dark"` on <html>; index.css reads it.
 * public/theme-init.js applies the same choice before the app loads, so the page never flashes
 * the wrong theme. Keep the storage key and logic of the two files the same.
 */
import { useSyncExternalStore } from 'react'

export type ThemePreference = 'light' | 'dark' | 'system'

export const THEME_KEY = 'fhc-theme'
const CHANGED = 'fhc:theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function isPreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system'
}

export function readThemePreference(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_KEY)
    return isPreference(stored) ? stored : 'system'
  } catch {
    // Storage can be blocked, as in some private windows. The system setting still applies.
    return 'system'
  }
}

function systemPrefersDark(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(DARK_QUERY).matches
}

export function resolveTheme(preference: ThemePreference): 'light' | 'dark' {
  if (preference === 'system') {
    return systemPrefersDark() ? 'dark' : 'light'
  }
  return preference
}

export function applyTheme(preference: ThemePreference = readThemePreference()) {
  document.documentElement.dataset.theme = resolveTheme(preference)
}

export function setThemePreference(preference: ThemePreference) {
  try {
    if (preference === 'system') {
      window.localStorage.removeItem(THEME_KEY)
    } else {
      window.localStorage.setItem(THEME_KEY, preference)
    }
  } catch {
    // Not remembered, but still applied for this visit.
  }
  applyTheme(preference)
  window.dispatchEvent(new Event(CHANGED))
}

/**
 * Applies the theme now and follows the system setting while the choice is System, so a phone
 * switching to dark at sunset takes the app with it. Call once at startup.
 */
export function startTheme(): () => void {
  applyTheme()
  // Another tab changing the choice changes this one too.
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_KEY || event.key === null) {
      applyTheme()
    }
  }
  window.addEventListener('storage', onStorage)
  if (typeof window.matchMedia !== 'function') {
    return () => window.removeEventListener('storage', onStorage)
  }
  const query = window.matchMedia(DARK_QUERY)
  const onChange = () => {
    if (readThemePreference() === 'system') {
      applyTheme('system')
    }
  }
  query.addEventListener('change', onChange)
  return () => {
    window.removeEventListener('storage', onStorage)
    query.removeEventListener('change', onChange)
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange)
  // Another tab changing the choice changes it here too.
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CHANGED, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export function useThemePreference(): ThemePreference {
  return useSyncExternalStore(subscribe, readThemePreference)
}
