import { ChevronRight, House, LogOut, Menu, UtensilsCrossed, X } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { logout, type Account } from '../../api/auth'
import { ApiError } from '../../api/client'
import { profilePhotoUrl } from '../../api/profiles'
import { Avatar } from '../../components/Avatar'
import { BrandMark } from '../../components/BrandMark'
import { ErrorNote } from '../../components/Feedback'
import { tabStops } from '../../components/focusable'
import { ThemeToggle } from '../../components/ThemeToggle'
import { Link, navigate, profilePath, usePathname, useRoute } from '../../router'
import { groupProfiles, useNavProfiles } from './NavProfiles'
import { initials } from './initials'

type Props = {
  account: Account
  onSignedOut: () => void
  children: ReactNode
}

/** One sidebar link, with orange reserved for the current page. */
const navItem =
  'flex min-h-10 items-center gap-3 rounded-control px-2.5 py-2 text-sm font-medium transition-colors'
const navItemActive = 'bg-accent text-on-accent'
const navItemIdle = 'text-sidebar-text hover:bg-sidebar-hover hover:text-sidebar-strong'

/** The sidebar's contents, shared by the desktop column and the phone drawer. */
function Navigation({
  account,
  signingOut,
  onSignOut,
  inDrawer = false,
}: {
  account: Account
  signingOut: boolean
  onSignOut: () => void
  inDrawer?: boolean
}) {
  const route = useRoute()
  const { profiles, families } = useNavProfiles()
  const activeProfile = route.name === 'profile' ? route.profileId : null
  const groups = profiles ? groupProfiles(profiles, families) : []

  return (
    <div className="flex h-full flex-col gap-7 px-4 pt-6 pb-4">
      <div className={inDrawer ? 'pr-12 pl-2' : 'px-2'}>
        <Link to="/" className="inline-flex items-center gap-2.5 rounded-control text-sidebar-strong">
          <BrandMark className="size-9" onSidebar />
          <span className="text-sm leading-tight font-bold">
            Family Health <span className="block text-xs font-medium text-sidebar-text">Companion</span>
          </span>
        </Link>
      </div>

      <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto">
        <div>
          <h2 className="label-caps px-2.5 pb-2 text-sidebar-muted">Workspace</h2>
          <ul className="space-y-0.5">
            <li>
              <Link
                to="/"
                aria-current={route.name === 'home' ? 'page' : undefined}
                className={`${navItem} ${route.name === 'home' ? navItemActive : navItemIdle}`}
              >
                <House aria-hidden="true" className="size-4.5" />
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/meals"
                aria-current={route.name === 'meals' ? 'page' : undefined}
                className={`${navItem} ${route.name === 'meals' ? navItemActive : navItemIdle}`}
              >
                <UtensilsCrossed aria-hidden="true" className="size-4.5" />
                Meal ideas
              </Link>
            </li>
          </ul>
        </div>

        {profiles && profiles.length === 0 && (
          <div className="px-2.5">
            <h2 className="label-caps text-sidebar-muted">People</h2>
            <p className="mt-2 text-sm text-sidebar-text">No one yet. Add a person from Home.</p>
          </div>
        )}
        {groups.map((group) => (
          <div key={group.key}>
            <h2 className="label-caps truncate px-2.5 text-sidebar-muted">{group.label}</h2>
            <ul className="mt-2 space-y-0.5">
              {group.profiles.map((profile) => {
                const active = profile.id === activeProfile
                return (
                  <li key={profile.id}>
                    <Link
                      to={profilePath(profile.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`${navItem} ${active ? navItemActive : navItemIdle}`}
                    >
                      <Avatar
                        name={profile.fullName}
                        photoUrl={profilePhotoUrl(profile)}
                        className="size-7 bg-sage-tint text-[0.6875rem] font-semibold text-link"
                      />
                      <span className="min-w-0 truncate">{profile.fullName}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-3 border-t border-sidebar-line pt-4">
        <div className="flex items-center gap-3 px-1">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-clay-tint text-xs font-semibold text-strong"
          >
            {initials(account.displayName)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-sidebar-strong">{account.displayName}</span>
            <span className="block truncate text-xs text-sidebar-text">{account.email}</span>
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 px-1">
          <ThemeToggle />
          <button
            type="button"
            onClick={onSignOut}
            disabled={signingOut}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-control px-1.5 text-xs font-medium whitespace-nowrap text-sidebar-text transition-colors hover:bg-sidebar-hover hover:text-sidebar-strong disabled:opacity-60"
          >
            <LogOut aria-hidden="true" className="size-3.5 shrink-0" />
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * The signed-in frame: a sidebar on wide screens, and a top bar with a slide-in menu on phones.
 * Pages render inside it and own their headings.
 */
export function AppShell({ account, onSignedOut, children }: Props) {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const main = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const route = useRoute()
  const { profiles, families } = useNavProfiles()
  const currentProfile = route.name === 'profile' ? profiles?.find((profile) => profile.id === route.profileId) : undefined
  const currentFamily = currentProfile ? families.find((family) => family.id === currentProfile.familyId) : undefined
  const pageLabel = route.name === 'profile' ? currentProfile?.fullName ?? 'Profile'
    : route.name === 'meals' ? 'Meal ideas'
      : route.name === 'notFound' ? 'Page not found'
        : 'Family home'
  // A profile's tabs are one page: switching tabs keeps focus on the tabs.
  const page = route.name === 'profile' ? `profile:${route.profileId}` : pathname
  const firstPage = useRef(page)
  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Following a link closes the phone menu.
  const [menuPath, setMenuPath] = useState(pathname)
  if (menuPath !== pathname) {
    setMenuPath(pathname)
    setMenuOpen(false)
  }

  // After following a link, focus moves to the new page so screen readers announce it.
  // The first page load keeps the browser's own focus.
  useEffect(() => {
    if (page !== firstPage.current) {
      firstPage.current = ''
      main.current?.focus({ preventScroll: true })
    }
  }, [page])

  useEffect(() => {
    if (!menuOpen) {
      return
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  function closeMenu() {
    setMenuOpen(false)
    menuButton.current?.focus()
  }

  /** Tab stays inside the open menu, as in any modal dialog. */
  function trapFocus(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab') {
      return
    }
    const focusable = tabStops(event.currentTarget)
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  async function handleSignOut() {
    setSigningOut(true)
    setError(null)
    try {
      await logout()
      onSignedOut()
      navigate('/sign-in')
    } catch (failure) {
      // The session has already ended, so the user is signed out.
      if (failure instanceof ApiError && failure.status === 401) {
        onSignedOut()
        navigate('/sign-in')
        return
      }
      setMenuOpen(false)
      setError('You could not be signed out. Please try again.')
      setSigningOut(false)
    }
  }

  const navigationProps = { account, signingOut, onSignOut: handleSignOut }

  return (
    <div className="flex min-h-screen flex-col lg:pl-60">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:text-link focus:shadow-pop"
      >
        Skip to content
      </a>

      <aside className="on-sidebar fixed inset-y-0 left-0 z-30 hidden w-60 bg-sidebar lg:block">
        <Navigation {...navigationProps} />
      </aside>

      <header className="sticky top-0 z-20 border-b border-line bg-surface">
        <div className="mx-auto flex min-h-15 w-full max-w-6xl items-center gap-2 px-3 sm:gap-4 sm:px-6 lg:px-10">
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            className="grid size-10 shrink-0 place-items-center rounded-control text-link hover:bg-raised lg:hidden"
          >
            <Menu aria-hidden="true" className="size-5" />
          </button>
          <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
            <ol className="flex items-center gap-1.5 text-sm text-muted sm:gap-2">
              <li className="min-w-0 shrink">
                <Link to="/" className="block truncate rounded-control hover:text-link hover:underline" title={currentFamily?.name ?? 'Workspace'}>
                  {currentFamily?.name ?? 'Workspace'}
                </Link>
              </li>
              <li className="flex min-w-0 shrink-[0.7] items-center gap-1.5 sm:gap-2">
                <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
                <span aria-current="page" className="min-w-0 truncate font-semibold text-strong" title={pageLabel}>{pageLabel}</span>
              </li>
            </ol>
          </nav>
          <Avatar name={account.displayName} photoUrl={null} className="size-8 bg-clay-tint text-xs font-semibold text-clay" />
        </div>
      </header>

      {menuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          onKeyDown={trapFocus}
        >
          <div className="absolute inset-0 bg-scrim" onClick={closeMenu} />
          <div className="on-sidebar absolute inset-y-0 left-0 w-72 max-w-[85vw] animate-fade-in bg-sidebar shadow-pop">
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              autoFocus
              className="absolute top-4 right-3 grid size-9 place-items-center rounded-control text-sidebar-text hover:bg-sidebar-hover hover:text-sidebar-strong"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
            <Navigation {...navigationProps} inDrawer />
          </div>
        </div>
      )}

      <main id="main" ref={main} tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-10 lg:py-7">
        {error && (
          <div className="mb-4">
            <ErrorNote message={error} />
          </div>
        )}
        {children}
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 pb-6 text-center text-xs text-muted sm:px-6 lg:px-10">
        Prototype. Use synthetic data only and do not enter real health information.
      </footer>
    </div>
  )
}
