import type { LucideIcon } from 'lucide-react'
import { ChevronRight, HousePlus, KeyRound, RotateCw, UtensilsCrossed } from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { errorMessage } from '../../api/client'
import { listFamilies, type FamilySummary } from '../../api/families'
import { listProfiles, type Profile } from '../../api/profiles'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Dialog } from '../../components/Dialog'
import { ErrorNote } from '../../components/Feedback'
import { Link } from '../../router'
import { FamilyProfilesArt } from '../landing/Illustrations'
import { useNavProfiles } from '../shell/NavProfiles'
import { CreateFamilyForm, JoinFamilyForm } from './FamilyForms'
import { FamilySection } from './FamilySection'
import { ProfileCard } from './ProfileCard'

type Data = { families: FamilySummary[]; profiles: Profile[] }

/** The family overview on Home (Step 5, D-041): quick actions, then each family's people and members. */
export function Dashboard() {
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [revision, setRevision] = useState(0)
  const [dialog, setDialog] = useState<'create' | 'join' | null>(null)
  const { reload: reloadNav } = useNavProfiles()

  const refresh = useCallback(() => {
    setDialog(null)
    setRevision((current) => current + 1)
    reloadNav()
  }, [reloadNav])

  useEffect(() => {
    let ignore = false
    Promise.all([listFamilies(), listProfiles()]).then(
      ([families, profiles]) => {
        if (!ignore) {
          setData({ families: families.items, profiles: profiles.items })
          setError(null)
        }
      },
      (failure) => {
        if (!ignore) {
          setError(errorMessage(failure))
        }
      },
    )
    return () => {
      ignore = true
    }
  }, [revision])

  function retry() {
    setError(null)
    setRevision((current) => current + 1)
  }

  if (error && !data) {
    return (
      <div className="max-w-xl space-y-4">
        <ErrorNote message={error} />
        <Button icon={RotateCw} onClick={retry}>
          Try again
        </Button>
      </div>
    )
  }
  if (!data) {
    return <DashboardSkeleton />
  }

  const familyIds = new Set(data.families.map((family) => family.id))
  // Profiles shared with this account from a family it isn't a member of.
  const shared = data.profiles.filter((profile) => !familyIds.has(profile.familyId))

  if (data.families.length === 0 && shared.length === 0) {
    return (
      <div className="space-y-6">
        <ErrorNote message={error} />
        <section
          aria-labelledby="getting-started"
          className="grid items-center gap-8 rounded-dialog border border-line bg-care-panel p-6 sm:p-8 md:grid-cols-[1.4fr_1fr]"
        >
          <div>
            <h2 id="getting-started" className="title-section sm:text-[1.625rem]">
              No profiles yet
            </h2>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-body">
              Start a family to keep records for yourself and the people you look after, or join one with a code from a
              family manager.
            </p>
          </div>
          <div className="mx-auto w-full max-w-60">
            <FamilyProfilesArt />
          </div>
        </section>
        <div className="grid items-start gap-6 md:grid-cols-2">
          <Card title="Create a family" description="You become its manager. Then add the people you look after.">
            <CreateFamilyForm onCreated={refresh} />
          </Card>
          <Card title="Join a family" description="Someone in the family gave you a code.">
            <JoinFamilyForm onJoined={refresh} />
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <ErrorNote message={error} />

      {data.families.map((family) => (
        <FamilySection
          key={family.id}
          summary={family}
          profiles={data.profiles.filter((profile) => profile.familyId === family.id)}
          onChanged={refresh}
        />
      ))}

      {shared.length > 0 && (
        <section aria-labelledby="shared-profiles" className="space-y-5">
          <div>
            <h2 id="shared-profiles" className="title-section">
              Shared with you
            </h2>
            <p className="mt-1 text-sm text-body">People from other families whose profiles you were given access to.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {shared.map((profile) => (
              <li key={profile.id}>
                <ProfileCard profile={profile} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="quick-actions-title">
        <h2 id="quick-actions-title" className="title-section mb-3">Quick actions</h2>
        <ul aria-label="Quick actions" className="grid gap-3 sm:grid-cols-3">
          <li>
            <QuickAction icon={UtensilsCrossed} label="Meal ideas" detail="Recipes from what you have" to="/meals" warm />
          </li>
          <li>
            <QuickAction icon={HousePlus} label="Create a family" detail="Start another family" onClick={() => setDialog('create')} />
          </li>
          <li>
            <QuickAction icon={KeyRound} label="Join with a code" detail="From a family manager" onClick={() => setDialog('join')} />
          </li>
        </ul>
      </section>

      <Dialog open={dialog === 'create'} title="Create a family" onClose={() => setDialog(null)}>
        <CreateFamilyForm onCreated={refresh} />
      </Dialog>
      <Dialog open={dialog === 'join'} title="Join a family" onClose={() => setDialog(null)}>
        <JoinFamilyForm onJoined={refresh} />
      </Dialog>
    </div>
  )
}

/** A compact shortcut: an icon, what it does, and a short line of detail. A link or a button. */
function QuickAction({
  icon: Icon,
  label,
  detail,
  to,
  onClick,
  warm = false,
}: {
  icon: LucideIcon
  label: string
  detail: string
  to?: string
  onClick?: () => void
  warm?: boolean
}) {
  const className =
    'group flex h-full w-full items-center gap-3 rounded-card border border-line bg-surface px-4 py-3 text-left transition hover:border-primary/45 hover:shadow-card'
  const content: ReactNode = (
    <>
      <span className={'grid size-9 shrink-0 place-items-center rounded-control ' + (warm ? 'bg-clay-tint text-clay' : 'bg-primary-tint text-link')}>
        <Icon aria-hidden="true" className="size-4.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-strong">{label}</span>
        <span className="block text-xs text-muted">{detail}</span>
      </span>
      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-link" />
    </>
  )
  return to ? (
    <Link to={to} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={`${className} cursor-pointer`}>
      {content}
    </button>
  )
}

/** The shape of Home while it loads: quick actions, a family header, and people. */
function DashboardSkeleton() {
  const bar = 'animate-pulse rounded bg-skeleton'
  return (
    <div role="status" className="space-y-12">
      <span className="sr-only">Loading…</span>
      <div aria-hidden="true" className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className={`h-16 rounded-card ${bar}`} />
        ))}
      </div>
      <div aria-hidden="true" className="space-y-5">
        <div className="flex items-center gap-3">
          <div className={`size-12 rounded-full ${bar}`} />
          <div className="space-y-2">
            <div className={`h-5 w-44 ${bar}`} />
            <div className={`h-3 w-28 ${bar}`} />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1].map((item) => (
            <div key={item} className={`h-24 rounded-card ${bar}`} />
          ))}
        </div>
      </div>
    </div>
  )
}
