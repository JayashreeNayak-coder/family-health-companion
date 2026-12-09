import type { LucideIcon } from 'lucide-react'
import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) {
    return null
  }
  return (
    <p
      role="alert"
      className="mt-3 flex items-start gap-2 rounded-control bg-danger-bg px-3 py-2.5 text-sm text-strong"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" />
      <span>{message}</span>
    </p>
  )
}

/** Shows a missing value as missing, never as blank or zero. */
export function Missing({ children = 'Not recorded' }: { children?: ReactNode }) {
  return <span className="text-muted italic">{children}</span>
}

/** Grey placeholder lines while content loads. Screen readers hear "Loading…". */
export function Loading({ lines = 3 }: { lines?: number }) {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: lines }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="h-3.5 animate-pulse rounded bg-skeleton"
          style={{ width: `${90 - index * 15}%` }}
        />
      ))}
    </div>
  )
}

/** What an empty list means, and what to do next. */
export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon?: LucideIcon
  title: string
  children?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center rounded-card border border-line bg-raised px-4 py-9 text-center">
      {Icon && (
        <span className="mb-3 grid size-11 place-items-center rounded-full bg-sage-tint text-link">
          <Icon aria-hidden="true" className="size-5" />
        </span>
      )}
      <p className="font-semibold text-strong">{title}</p>
      {children && <div className="mt-1 max-w-md text-sm text-body">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
