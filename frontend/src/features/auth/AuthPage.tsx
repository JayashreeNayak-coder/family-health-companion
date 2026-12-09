import { ArrowLeft, ArrowRight, CircleCheck } from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { fetchProviders, login, register, type Account } from '../../api/auth'
import { ApiError, type FieldError } from '../../api/client'
import { BrandName } from '../../components/BrandMark'
import { Button, buttonClass } from '../../components/Button'
import { ThemeToggle } from '../../components/ThemeToggle'
import { ErrorNote } from '../../components/Feedback'
import { PasswordInput } from '../../components/PasswordInput'
import { inputClass } from '../../components/formStyles'
import { useDocumentTitle } from '../../components/useDocumentTitle'
import { Link } from '../../router'
import { ProductPreview } from '../landing/ProductPreview'
import { resetOnboarding } from '../onboarding/onboardingState'

type Mode = 'login' | 'register'

function messageFor(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0 || error.status >= 500) {
      return 'The service is unavailable. Please try again later.'
    }
    return error.message
  }
  return 'Something went wrong. Please try again.'
}

/** Shared by sign-in, registration, and password recovery. */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
          <Link to="/" aria-label="Family Health Companion, home" className="rounded-control">
            <BrandName className="text-sm leading-tight sm:text-base" />
          </Link>
          <Link to="/" className={buttonClass('ghost', 'sm')}>
            <ArrowLeft aria-hidden="true" className="size-4" /> Home
          </Link>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-8 md:grid-cols-2 lg:py-8">
        <main className="flex items-start justify-center py-2 md:col-start-2 md:row-start-1 md:items-center md:py-8">
          <div className="w-full max-w-md rounded-dialog border border-line bg-surface p-4 shadow-card sm:p-7">{children}</div>
        </main>
        <aside
          aria-label="About Family Health Companion"
          className="care-art hidden flex-col items-start justify-between gap-12 rounded-dialog p-9 text-sidebar-text md:col-start-1 md:row-start-1 md:flex lg:p-12"
        >
          <div>
            <p className="max-w-[25rem] font-display text-[clamp(2.3rem,4.5vw,4rem)] leading-[1.04] font-extrabold tracking-[-0.055em] text-sidebar-strong">
              Look after the people you <span className="text-sidebar-text">love.</span>
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed">Find the right records when someone in your family needs them.</p>
          </div>
          <ProductPreview />
        </aside>
      </div>

      <footer className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pb-6 text-xs text-muted sm:px-8">
        <p>Prototype. Use synthetic data only and do not enter real health information.</p>
        <ThemeToggle />
      </footer>
    </div>
  )
}
/** Why Google sign-in came back to this page, from the backend's redirect (D-028). */
const GOOGLE_PROBLEMS: Record<string, string> = {
  'email-not-verified': "Your Google account's email address isn't verified, so it can't be used here.",
  'account-disabled': 'This account is disabled.',
  'linked-to-another-google-account': 'This email is already linked to a different Google account.',
}

function googleProblem(): string | null {
  const reason = new URLSearchParams(window.location.search).get('google')
  if (!reason) {
    return null
  }
  return GOOGLE_PROBLEMS[reason] ?? "Google sign-in didn't finish. Please try again."
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  )
}

export function AuthPage({
  mode,
  notice = null,
  onSignedIn,
}: {
  mode: Mode
  /** A message from the previous page, such as after a password reset. */
  notice?: string | null
  onSignedIn: (account: Account) => void
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([])
  const [google, setGoogle] = useState(false)
  const [googleError] = useState(googleProblem)

  useEffect(() => {
    let ignore = false
    fetchProviders().then((providers) => {
      if (!ignore) {
        setGoogle(providers.google)
      }
    })
    return () => {
      ignore = true
    }
  }, [])

  const isRegister = mode === 'register'
  useDocumentTitle(isRegister ? 'Create an account' : 'Sign in')

  // Switching between sign-in and registration starts the form afresh, except the email.
  const [shownMode, setShownMode] = useState(mode)
  if (shownMode !== mode) {
    setShownMode(mode)
    setPassword('')
    setError(null)
    setFieldErrors([])
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    setFieldErrors([])
    try {
      if (isRegister) {
        await register({ email, password, displayName })
        // A new account in this browser sees the introduction slides once (D-040).
        resetOnboarding()
      }
      onSignedIn(await login({ email, password }))
    } catch (failure) {
      setPassword('')
      if (failure instanceof ApiError && failure.fieldErrors.length > 0) {
        setFieldErrors(failure.fieldErrors)
      } else {
        setError(messageFor(failure))
      }
      setSubmitting(false)
    }
  }

  function errorFor(field: string) {
    return fieldErrors.find((item) => item.field === field)?.message
  }

  /** The error under a field, named so the field can point at it with aria-describedby. */
  function fieldError(field: string) {
    const message = errorFor(field)
    return (
      message && (
        <p id={`${field}-error`} className="mt-1.5 text-sm text-danger">
          {message}
        </p>
      )
    )
  }

  /** aria-invalid and aria-describedby for a field, from its error and any hint. */
  function described(field: string, hint?: string) {
    const ids = [hint, errorFor(field) ? `${field}-error` : undefined].filter(Boolean).join(' ')
    return { 'aria-invalid': errorFor(field) ? true : undefined, 'aria-describedby': ids || undefined }
  }

  const labelClass = 'block text-sm font-medium text-strong'

  return (
    <AuthFrame>
      <h1 className="title-page">
        {isRegister ? 'Create your account' : 'Sign in'}
      </h1>
      <p className="mt-2 text-sm text-body">
        {isRegister ? 'Already have an account? ' : 'New to Family Health Companion? '}
        <Link to={isRegister ? '/sign-in' : '/register'} className="font-semibold text-link underline-offset-2 hover:underline">
          {isRegister ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
      {notice && (
        <p role="status" className="mt-6 flex items-start gap-2 rounded-control bg-success-bg px-3 py-2.5 text-sm text-strong">
          <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
          <span>{notice}</span>
        </p>
      )}
      <ErrorNote message={googleError} />

      <form className="mt-6 space-y-4 [&_input]:min-h-11" onSubmit={handleSubmit}>
        {isRegister && (
          <div>
            <label htmlFor="displayName" className={labelClass}>
              Your name
            </label>
            <input
              id="displayName"
              className={inputClass}
              autoComplete="name"
              placeholder="Enter your name"
              required
              maxLength={100}
              {...described('displayName')}
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
            />
            {fieldError('displayName')}
          </div>
        )}

        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            className={inputClass}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            maxLength={254}
            {...described('email')}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          {fieldError('email')}
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>Password</label>
          <PasswordInput
            id="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            required
            placeholder={isRegister ? 'Create a password' : 'Enter your password'}
            minLength={isRegister ? 12 : undefined}
            {...described('password', isRegister ? 'password-hint' : undefined)}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {isRegister && (
            <p id="password-hint" className="mt-1.5 text-sm text-muted">
              At least 12 characters.
            </p>
          )}
          {fieldError('password')}
          {!isRegister && (
            <div className="mt-1 text-right">
              <Link to="/forgot-password" className="inline-block rounded-control py-1 text-sm font-medium text-link underline-offset-2 hover:underline">
                Forgot password?
              </Link>
            </div>
          )}
        </div>

        <ErrorNote message={error} />

        <Button type="submit" variant="primary" size="md" busy={submitting} className="min-h-11 w-full justify-between!">
          {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
          {!submitting && <ArrowRight aria-hidden="true" className="size-4" />}
        </Button>
      </form>

      {google && (
        <>
          <div className="my-4 flex items-center gap-3 text-sm text-muted">
            <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
          </div>
          <a href="/oauth2/authorization/google" className={buttonClass('secondary', 'md') + ' min-h-11 w-full'}>
            <GoogleMark />
            Continue with Google
          </a>
        </>
      )}
    </AuthFrame>
  )
}
