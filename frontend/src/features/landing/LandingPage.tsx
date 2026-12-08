import { ArrowRight, FolderHeart, LockKeyhole, Pill, ShieldCheck } from 'lucide-react'
import { BrandName } from '../../components/BrandMark'
import { buttonClass } from '../../components/Button'
import { ThemeToggle } from '../../components/ThemeToggle'
import { useDocumentTitle } from '../../components/useDocumentTitle'
import { Link } from '../../router'
import { ProductPreview } from './ProductPreview'

const container = 'mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12'

const benefits = [
  { icon: FolderHeart, color: 'bg-sage-tint', title: 'Find records faster', text: 'Visits, lab results and documents in one place.' },
  { icon: Pill, color: 'bg-clay-tint', title: 'Keep track of medicines', text: 'Check schedules and record doses as you go.' },
  { icon: ShieldCheck, color: 'bg-lavender-tint', title: 'Share access by person', text: 'Choose who can see or manage each profile.' },
]

export function LandingPage() {
  useDocumentTitle("Keep your family's health records in one place")
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-strong">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:text-link focus:shadow-pop"
      >
        Skip to content
      </a>

      <header className="border-b border-line bg-surface">
        <div className={container + ' flex min-h-16 items-center justify-between gap-2 py-2 sm:gap-6'}>
          <Link to="/" aria-label="Family Health Companion, home" className="min-w-0 rounded-control">
            <BrandName className="text-xs leading-tight sm:text-base" />
          </Link>
          <nav aria-label="On this page" className="hidden items-center gap-6 text-sm font-medium text-body md:flex">
            <a href="#features" className="rounded-control hover:text-link hover:underline">What you can manage</a>
            <a href="#privacy" className="rounded-control hover:text-link hover:underline">Privacy</a>
          </nav>
          <nav aria-label="Account" className="flex shrink-0 items-center gap-1 sm:gap-3">
            <Link to="/sign-in" className={buttonClass('ghost', 'sm') + ' max-sm:px-2'}>Sign in</Link>
            <Link to="/register" className={buttonClass('primary', 'sm')}>Get started</Link>
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1} className={container + ' flex-1 focus:outline-none'}>
        <section aria-labelledby="hero-title" className="grid items-center gap-7 border-b border-line py-8 md:grid-cols-2 md:gap-12 md:py-12">
          <div>
            <h1 id="hero-title" className="font-display text-[clamp(2.5rem,6.5vw,5.25rem)] leading-[0.99] font-[570] tracking-[-0.05em]">
              Family health, <em className="block text-link">in one place.</em>
            </h1>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-body sm:mt-5 sm:text-lg">
              Keep track of doctor visits, medicines and lab reports for the people you care for.
            </p>
            <Link to="/register" className={buttonClass('primary', 'md') + ' mt-5 min-h-11 px-5 sm:mt-6'}>
              Create an account
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <p className="mt-4 flex items-center gap-2 text-sm text-muted">
              <LockKeyhole aria-hidden="true" className="size-4 shrink-0" />
              You choose who can see each profile.
            </p>
          </div>
          <div className="care-art grid place-items-center rounded-dialog p-5 sm:p-8 md:min-h-[22rem]">
            <ProductPreview />
          </div>
        </section>

        <section id="features" aria-labelledby="features-title" className="py-6 md:py-8">
          <h2 id="features-title" className="text-xl font-semibold tracking-tight sm:text-2xl">What you can manage</h2>
          <ul className="mt-3 grid gap-3 md:grid-cols-3">
            {benefits.map(({ icon: Icon, color, title, text }) => (
              <li key={title} className="flex gap-3 rounded-card border border-line bg-surface p-4">
                <span className={'grid size-10 shrink-0 place-items-center rounded-control text-strong ' + color}>
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-body">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <details id="privacy" className="mb-6 max-w-3xl scroll-mt-4 text-sm text-body">
          <summary className="w-fit cursor-pointer rounded-control py-2 font-medium text-link">Privacy and sharing</summary>
          <p className="mt-2 leading-relaxed">
            Only people with access to a profile can open its documents. A profile manager can share an emergency card with
            selected details by link or QR code. If you use AI to read a document, you choose which records from its draft to save.
          </p>
        </details>
      </main>

      <footer className="border-t border-line">
        <div className={container + ' flex flex-wrap items-center justify-between gap-4 py-5 text-xs leading-relaxed text-muted'}>
          <div className="max-w-xl">
            <p>Prototype. Use synthetic data only and do not enter real health information.</p>
            <p className="mt-1">For organising health records. In an emergency, call your local emergency number.</p>
          </div>
          <ThemeToggle />
        </div>
      </footer>
    </div>
  )
}
