import { useEffect, useState, type ReactNode } from 'react'
import { fetchCurrentAccount, type Account } from './api/auth'
import { BrandMark } from './components/BrandMark'
import { Button } from './components/Button'
import { Loading } from './components/Feedback'
import { ToastProvider } from './components/Toast'
import { AuthPage } from './features/auth/AuthPage'
import { PublicEmergencyCardPage } from './features/emergencyCard/PublicEmergencyCardPage'
import { ForgotPasswordPage, ResetPasswordPage } from './features/auth/PasswordResetPages'
import { HomePage } from './features/home/HomePage'
import { LandingPage } from './features/landing/LandingPage'
import { OnboardingGate } from './features/onboarding/Onboarding'
import { MealsPage } from './features/meals/MealsPage'
import { ProfilePage } from './features/profiles/ProfilePage'
import { AppShell } from './features/shell/AppShell'
import { NavProfilesProvider } from './features/shell/NavProfiles'
import { NotFoundPage } from './features/shell/NotFoundPage'
import { navigate, useRoute, type Route } from './router'

type Session =
  | { state: 'loading' }
  | { state: 'unavailable' }
  | { state: 'signedOut' }
  | { state: 'signedIn'; account: Account }

/** Pages for signed-out visitors. A signed-in visitor at one of them goes home. */
function isAuthRoute(route: Route) {
  return route.name === 'signIn' || route.name === 'register' || route.name === 'forgotPassword'
}

function Centered({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm text-center">
        <BrandMark className="mx-auto mb-6 size-12 rounded-xl" iconClassName="size-7" />
        {children}
      </div>
    </div>
  )
}

export function App() {
  const route = useRoute()
  const [session, setSession] = useState<Session>({ state: 'loading' })
  const [attempt, setAttempt] = useState(0)
  // Shown on the sign-in page after a password reset.
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false

    fetchCurrentAccount().then(
      (account) => {
        if (!ignore) {
          setSession(account ? { state: 'signedIn', account } : { state: 'signedOut' })
        }
      },
      () => {
        if (!ignore) {
          setSession({ state: 'unavailable' })
        }
      },
    )

    return () => {
      ignore = true
    }
  }, [attempt])

  // A signed-in visitor at the sign-in address goes home. A signed-out visitor elsewhere sees
  // sign-in at the address they asked for, so signing in brings them back to it.
  const signedInAtAuth = session.state === 'signedIn' && isAuthRoute(route)
  useEffect(() => {
    if (signedInAtAuth) {
      navigate('/', { replace: true })
    }
  }, [signedInAtAuth])

  function retry() {
    setSession({ state: 'loading' })
    setAttempt((current) => current + 1)
  }

  let content: ReactNode
  if (route.name === 'emergencyCard') {
    // Public: the same for everyone, signed in or not, and never inside the app's shell.
    content = <PublicEmergencyCardPage />
  } else if (session.state === 'loading') {
    content = (
      <Centered>
        <Loading lines={2} />
      </Centered>
    )
  } else if (session.state === 'unavailable') {
    content = (
      <Centered>
        <div role="alert">
          <p className="text-body">The service is unavailable. Please try again later.</p>
          <Button variant="primary" size="md" className="mt-4" onClick={retry}>
            Try again
          </Button>
        </div>
      </Centered>
    )
  } else if (route.name === 'resetPassword') {
    // Works signed in or out: a reset signs the account out everywhere anyway.
    content = (
      <ResetPasswordPage
        onDone={(message) => {
          setNotice(message)
          setSession({ state: 'signedOut' })
        }}
      />
    )
  } else if (session.state === 'signedOut') {
    // "/" introduces the product (Step 4, D-040). Any other address still shows sign-in there,
    // so a bookmarked page comes back after signing in.
    content =
      route.name === 'home' ? (
        <LandingPage />
      ) : route.name === 'forgotPassword' ? (
        <ForgotPasswordPage />
      ) : (
        <AuthPage
          mode={route.name === 'register' ? 'register' : 'login'}
          notice={notice}
          onSignedIn={(account) => {
            setNotice(null)
            setSession({ state: 'signedIn', account })
          }}
        />
      )
  } else {
    const account = session.account
    content = (
      // The introduction slides come first for a brand-new account (D-040), then the app.
      <OnboardingGate key={account.id}>
        <NavProfilesProvider>
          <AppShell
            account={account}
            onSignedOut={() => {
              // Signing out from Home ends on the sign-in form, as before the landing page existed.
              if (route.name === 'home') {
                navigate('/sign-in', { replace: true })
              }
              setSession({ state: 'signedOut' })
            }}
          >
            {(route.name === 'home' || isAuthRoute(route)) && <HomePage account={account} />}
            {route.name === 'meals' && <MealsPage />}
            {route.name === 'profile' && (
              <ProfilePage key={route.profileId} profileId={route.profileId} section={route.section} />
            )}
            {route.name === 'notFound' && <NotFoundPage />}
          </AppShell>
        </NavProfilesProvider>
      </OnboardingGate>
    )
  }

  return <ToastProvider>{content}</ToastProvider>
}
