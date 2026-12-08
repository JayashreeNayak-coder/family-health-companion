import { HeartPulse } from 'lucide-react'

/**
 * The product mark: a heart line on evergreen. Decorative, because the product name is always
 * written beside it or in the page title.
 */
export function BrandMark({ className = 'size-8', iconClassName = 'size-5' }: { className?: string; iconClassName?: string }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-lg bg-primary text-on-primary ${className}`}>
      <HeartPulse className={iconClassName} />
    </span>
  )
}

/** The mark with the product name, as a link home on signed-out pages. */
export function BrandName({ className = '' }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 font-semibold text-strong ${className}`}>
      <BrandMark />
      <span>Family Health Companion</span>
    </span>
  )
}
