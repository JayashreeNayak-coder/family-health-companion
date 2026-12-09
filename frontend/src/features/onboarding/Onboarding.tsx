import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { listFamilies } from '../../api/families'
import { listProfiles } from '../../api/profiles'
import { BrandName } from '../../components/BrandMark'
import { Button } from '../../components/Button'
import { Loading } from '../../components/Feedback'
import { ThemeToggle } from '../../components/ThemeToggle'
import { useDocumentTitle } from '../../components/useDocumentTitle'
import { FamilyProfilesArt, RecordsTogetherArt, UnderstandArt } from '../landing/Illustrations'
import { markOnboardingSeen, onboardingSeen } from './onboardingState'

const SLIDES: { title: string; text: string; art: ReactNode }[] = [
  {
    title: "One place for your family's health",
    text: 'Keep health history, doctor visits, medicines, lab results, and documents together, for everyone you look after.',
    art: <RecordsTogetherArt />,
  },
  {
    title: 'Every family member, organised',
    text: 'Each person gets their own profile, including children and parents without an account. Invite family with a code, and choose who can view, edit, or manage each profile.',
    art: <FamilyProfilesArt />,
  },
  {
    title: 'Understand and organise health information',
    text: "See lab results over time and everything in date order. AI can read a document into a draft and write a summary that cites your records. Nothing is saved until you approve it, and it isn't medical advice.",
    art: <UnderstandArt />,
  },
]

/** Three short introduction slides, with Skip, Previous, Next, and Get started. */
export function Onboarding({ onDone }: { onDone: () => void }) {
  useDocumentTitle('Welcome')
  const [index, setIndex] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const slide = SLIDES[index]
  const last = index === SLIDES.length - 1

  // After Next or Previous, move focus to the new slide's title so screen readers read it.
  useEffect(() => {
    if (moved.current) {
      heading.current?.focus()
    }
  }, [index])

  function go(next: number) {
    moved.current = true
    setIndex(next)
  }

  function finish() {
    markOnboardingSeen()
    onDone()
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-4 py-5 sm:gap-3 sm:px-6">
        <BrandName className="min-w-0 text-xs sm:text-base" />
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <ThemeToggle />
          {!last && (
            <Button variant="ghost" onClick={finish}>
              Skip
            </Button>
          )}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 pb-10 sm:px-6">
        <section
          aria-roledescription="carousel"
          aria-label="Introduction"
          className="grid w-full items-center gap-8 md:grid-cols-[1.05fr_1fr] md:gap-14"
        >
          <div key={`art-${index}`} className="mx-auto w-full max-w-xs animate-fade-in rounded-dialog border border-line bg-care-panel p-4 sm:max-w-sm sm:p-8 md:max-w-none">
            {slide.art}
          </div>

          <div key={`text-${index}`} role="group" className="animate-fade-in rounded-dialog border border-line bg-surface p-5 sm:p-7" aria-roledescription="slide" aria-label={`${index + 1} of ${SLIDES.length}`}>
            <p className="label-caps inline-block rounded-full bg-clay-tint px-2.5 py-1 text-clay">
              Step {index + 1} of {SLIDES.length}
            </p>
            <h1 ref={heading} tabIndex={-1} className="title-page mt-3 focus:outline-none sm:text-[2.25rem] sm:leading-tight">
              {slide.title}
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-body">{slide.text}</p>

            <div className="mt-8 flex items-center gap-2" aria-hidden="true">
              {SLIDES.map((item, position) => (
                <span
                  key={item.title}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    position === index ? 'w-8 bg-accent-line' : 'w-1.5 bg-control/50'
                  }`}
                />
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {index > 0 && (
                <Button size="md" icon={ArrowLeft} onClick={() => go(index - 1)}>
                  Previous
                </Button>
              )}
              {last ? (
                <Button variant="primary" size="md" onClick={finish}>
                  Get started
                </Button>
              ) : (
                <Button variant="primary" size="md" onClick={() => go(index + 1)}>
                  Next
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Button>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

type Gate = 'checking' | 'show' | 'pass'

/**
 * Shows the introduction before the app to an account with no family and no shared profiles, once per browser
 * (D-040). An account with a family, or a browser that has seen it, goes straight through. If
 * the family list can't be loaded, it goes through too: the slides must never block the app.
 */
export function OnboardingGate({ children }: { children: ReactNode }) {
  const [gate, setGate] = useState<Gate>(() => (onboardingSeen() ? 'pass' : 'checking'))

  useEffect(() => {
    if (gate !== 'checking') {
      return
    }
    let ignore = false
    Promise.all([listFamilies(), listProfiles()]).then(
      ([families, profiles]) => {
        if (ignore) {
          return
        }
        if (families.items.length === 0 && profiles.items.length === 0) {
          setGate('show')
        } else {
          markOnboardingSeen()
          setGate('pass')
        }
      },
      () => {
        if (!ignore) {
          setGate('pass')
        }
      },
    )
    return () => {
      ignore = true
    }
  }, [gate])

  if (gate === 'checking') {
    return (
      <div className="grid min-h-screen place-items-center px-4">
        <div className="w-full max-w-sm">
          <Loading lines={2} />
        </div>
      </div>
    )
  }
  if (gate === 'show') {
    return <Onboarding onDone={() => setGate('pass')} />
  }
  return children
}
