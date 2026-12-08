import type { LucideIcon } from 'lucide-react'
import { Monitor, Moon, Sun } from 'lucide-react'
import { useId } from 'react'
import { setThemePreference, useThemePreference, type ThemePreference } from '../theme'

const OPTIONS: { value: ThemePreference; label: string; icon: LucideIcon }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

const tones = {
  /** On page surfaces, in either theme. */
  surface: {
    group: 'bg-raised ring-line',
    option: 'text-muted hover:text-strong',
    checked: 'bg-surface text-strong shadow-card ring-1 ring-line',
  },
}

/**
 * Light, Dark, or System, as three radio buttons drawn as a segmented control (D-039). The words
 * are always there for screen readers; `showLabels` also shows them on screen.
 */
export function ThemeToggle({
  tone = 'surface',
  showLabels = false,
  className = '',
}: {
  tone?: keyof typeof tones
  showLabels?: boolean
  className?: string
}) {
  const name = useId()
  const preference = useThemePreference()
  const style = tones[tone]

  return (
    <fieldset className={`inline-flex gap-0.5 rounded-control p-0.5 ring-1 ring-inset ${style.group} ${className}`}>
      <legend className="sr-only">Theme</legend>
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const checked = preference === value
        return (
          <label
            key={value}
            title={label}
            className={`inline-flex min-h-8 min-w-8 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-(--focus-color) ${
              checked ? style.checked : style.option
            }`}
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={checked}
              onChange={() => setThemePreference(value)}
              className="sr-only"
            />
            <Icon aria-hidden="true" className="size-4" />
            <span className={showLabels ? '' : 'sr-only'}>{label}</span>
          </label>
        )
      })}
    </fieldset>
  )
}
