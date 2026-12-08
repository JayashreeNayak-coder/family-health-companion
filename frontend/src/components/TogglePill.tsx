/** A checkbox drawn as a pill, so a row of choices stays compact and easy to tap. */
export function TogglePill({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label
      className={`inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary ${
        checked
          ? 'border-primary bg-primary-tint text-link'
          : 'border-control bg-surface text-body hover:bg-raised'
      }`}
    >
      <input type="checkbox" className="sr-only" checked={checked} onChange={onChange} />
      {label}
    </label>
  )
}
