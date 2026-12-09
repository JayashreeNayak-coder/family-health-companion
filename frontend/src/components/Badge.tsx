import type { LucideIcon } from 'lucide-react'
import { FileText, Sparkles, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import type { SourceType } from '../api/records'

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'review' | 'danger' | 'info'

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-raised text-body',
  brand: 'bg-primary-tint text-link',
  success: 'bg-success-bg text-success',
  review: 'bg-warning-bg text-warning',
  danger: 'bg-danger-bg text-danger',
  info: 'bg-info-bg text-info',
}

/** A short state or category label. Always text, so it never relies on colour alone. */
export function Badge({
  tone = 'neutral',
  icon: Icon,
  children,
}: {
  tone?: BadgeTone
  icon?: LucideIcon
  children: ReactNode
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${tones[tone]}`}
    >
      {Icon && <Icon aria-hidden="true" className="size-3.5" />}
      {children}
    </span>
  )
}

/**
 * Where a record came from, the same everywhere (docs/06 section 8.3). "From document" means
 * taken from an uploaded file. It doesn't mean the document was verified.
 */
export function SourceBadge({
  sourceType,
  sourceDocumentDeletedAt,
  quiet = false,
}: {
  sourceType: SourceType | undefined
  sourceDocumentDeletedAt?: string | null
  /** Plain text with its icon, no fill, so status labels beside it stand out (Step 6). */
  quiet?: boolean
}) {
  if (!sourceType) {
    return null
  }
  const documented = sourceType === 'DOCUMENTED'
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap ${
        quiet
          ? documented
            ? 'text-source-doc-fg'
            : 'text-muted'
          : `rounded-md px-2 py-0.5 ${documented ? 'bg-source-doc-bg text-source-doc-fg' : 'bg-source-user-bg text-source-user-fg'}`
      }`}
    >
      {documented ? (
        <FileText aria-hidden="true" className="size-3.5" />
      ) : (
        <UserRound aria-hidden="true" className="size-3.5" />
      )}
      {documented ? 'From document' : 'User reported'}
      {sourceDocumentDeletedAt ? ' · source document deleted' : ''}
    </span>
  )
}

/** Marks content the AI produced. It is never presented as a confirmed record. */
export function AiBadge({ children = 'AI generated' }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-source-ai-bg px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-source-ai-fg">
      <Sparkles aria-hidden="true" className="size-3.5" />
      {children}
    </span>
  )
}
