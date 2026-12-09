import { ChevronDown } from 'lucide-react'
import { useId, useRef, useState, type MouseEvent } from 'react'
import { Link, profilePath, type ProfileSection } from '../../router'

export type SectionTab = { id: ProfileSection; label: string }

const primarySections: ProfileSection[] = ['overview', 'history', 'medications', 'labs', 'documents']
const wideSections: ProfileSection[] = ['labs', 'documents']

export function ProfileSectionsNav({
  profileId,
  tabs,
  current,
}: {
  profileId: string
  tabs: SectionTab[]
  current: ProfileSection
}) {
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(current)
  const toggle = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  const primary = primarySections.flatMap((id) => tabs.filter((tab) => tab.id === id))
  const overflow = tabs.filter((tab) => !primarySections.includes(tab.id) || wideSections.includes(tab.id))
  const currentLabel = tabs.find((tab) => tab.id === current)?.label

  if (shown !== current) {
    setShown(current)
    setOpen(false)
  }

  function chooseSection(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    toggle.current?.focus({ preventScroll: true })
    setOpen(false)
  }

  return (
    <nav
      aria-label="Profile sections"
      className="relative flex flex-wrap items-center gap-x-1 border-b border-line sm:gap-x-3"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault()
          toggle.current?.focus()
          setOpen(false)
        }
      }}
    >
      <ul className="flex flex-wrap items-center gap-x-1 sm:gap-x-3">
        {primary.map((tab) => (
          <li key={tab.id} className={wideSections.includes(tab.id) ? 'hidden md:block' : undefined}>
            <Link
              to={profilePath(profileId, tab.id)}
              aria-current={tab.id === current ? 'page' : undefined}
              className={'inline-flex min-h-11 items-center rounded-t-control border-b-2 px-1.5 text-xs font-semibold hover:bg-raised sm:px-2 sm:text-sm ' +
                (tab.id === current ? 'border-accent-line text-link' : 'border-transparent text-body')}
            >
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
      {overflow.length > 0 && (
        <>
          <button
            type="button"
            ref={toggle}
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            onClick={() => setOpen((value) => !value)}
            className={'inline-flex min-h-11 items-center gap-1 rounded-t-control border-b-2 px-1.5 text-xs font-semibold hover:bg-raised sm:px-2 sm:text-sm ' +
              (!primarySections.includes(current) ? 'border-accent-line text-link' : wideSections.includes(current) ? 'border-accent-line text-link md:border-transparent md:text-body' : 'border-transparent text-body')}
          >
            More
            {!primarySections.includes(current) && currentLabel && <span className="sr-only">, current section {currentLabel}</span>}
            {wideSections.includes(current) && <span className="sr-only md:hidden">, current section {currentLabel}</span>}
            <ChevronDown aria-hidden="true" className={'size-3.5 transition-transform ' + (open ? 'rotate-180' : '')} />
          </button>
          {open && (
            <ul id={menuId} className="absolute inset-x-0 top-full z-10 mt-1 grid grid-cols-2 gap-1 rounded-card border border-line bg-surface p-2 shadow-pop md:right-auto md:w-80">
              {overflow.map((tab) => (
                <li key={tab.id} className={wideSections.includes(tab.id) ? 'md:hidden' : undefined}>
                  <Link
                    to={profilePath(profileId, tab.id)}
                    aria-current={tab.id === current ? 'page' : undefined}
                    onClick={chooseSection}
                    className={'flex min-h-11 items-center rounded-control px-2.5 py-1.5 text-sm font-medium ' +
                      (tab.id === current ? 'bg-clay-tint text-strong' : 'text-body hover:bg-raised hover:text-strong')}
                  >
                    {tab.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </nav>
  )
}
