import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ThemeToggle } from './components/ThemeToggle'
import { readThemePreference, setThemePreference, startTheme, THEME_KEY } from './theme'

/** A stand-in for the system setting, which jsdom doesn't have. */
function systemDark(initial: boolean) {
  let listener: (() => void) | null = null
  const query = {
    matches: initial,
    addEventListener: (_: string, callback: () => void) => {
      listener = callback
    },
    removeEventListener: () => {
      listener = null
    },
  }
  vi.stubGlobal('matchMedia', () => query)
  return {
    change(dark: boolean) {
      query.matches = dark
      listener?.()
    },
  }
}

const theme = () => document.documentElement.dataset.theme

afterEach(() => {
  vi.unstubAllGlobals()
  window.localStorage.clear()
  delete document.documentElement.dataset.theme
})

describe('theme', () => {
  it('follows the system by default, and keeps following it', () => {
    const system = systemDark(true)
    const stop = startTheme()
    expect(readThemePreference()).toBe('system')
    expect(theme()).toBe('dark')

    system.change(false)
    expect(theme()).toBe('light')
    stop()
  })

  it('remembers an explicit choice, which then wins over the system', () => {
    const system = systemDark(false)
    const stop = startTheme()
    setThemePreference('dark')
    expect(window.localStorage.getItem(THEME_KEY)).toBe('dark')
    expect(theme()).toBe('dark')

    system.change(false)
    expect(theme()).toBe('dark')

    setThemePreference('system')
    expect(window.localStorage.getItem(THEME_KEY)).toBeNull()
    expect(theme()).toBe('light')
    stop()
  })

  it('ignores a stored value it does not know', () => {
    window.localStorage.setItem(THEME_KEY, 'sepia')
    expect(readThemePreference()).toBe('system')
  })

  it('works without the system setting at all, as light', () => {
    startTheme()
    expect(theme()).toBe('light')
  })
})

describe('ThemeToggle', () => {
  it('offers Light, Dark, and System as radio buttons, and applies the one chosen', () => {
    systemDark(false)
    render(<ThemeToggle />)

    expect(screen.getByRole('group', { name: 'Theme' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked()

    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }))
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked()
    expect(theme()).toBe('dark')
  })
})
