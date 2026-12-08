import type { ReactNode } from 'react'

type Props = {
  title?: string
  description?: ReactNode
  /** Controls shown at the right of the header, such as an "Add" button. */
  actions?: ReactNode
  children: ReactNode
  className?: string
}

/** A surface that sets one group of content apart. Depth comes from the surface and a soft shadow (an edge of light in dark). */
export function Card({ title, description, actions, children, className = '' }: Props) {
  return (
    <section className={`rounded-card bg-surface p-5 shadow-card sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h3 className="text-base font-semibold text-strong">{title}</h3>}
            {description && <p className="mt-1 text-sm text-body">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  )
}
