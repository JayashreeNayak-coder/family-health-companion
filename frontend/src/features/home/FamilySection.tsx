import { Mail, Settings, UserPlus, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { errorMessage } from '../../api/client'
import { familyPhotoUrl, getFamily, type Family, type FamilySummary } from '../../api/families'
import type { Profile } from '../../api/profiles'
import { Avatar } from '../../components/Avatar'
import { Badge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import { EmptyState, ErrorNote } from '../../components/Feedback'
import { useToast } from '../../components/Toast'
import { initials } from '../shell/initials'
import { AddProfileForm, InviteForm } from './FamilyForms'
import { ManageFamilyDialog } from './ManageFamilyDialog'
import { ProfileCard } from './ProfileCard'

type Props = {
  summary: FamilySummary
  /** The profiles in this family that this account can open. */
  profiles: Profile[]
  onChanged: () => void
}

function roleLabel(role: FamilySummary['role']) {
  return role === 'MANAGER' ? 'Manager' : 'Member'
}

/** One family on Home: its people, its members, and adding or inviting someone. */
export function FamilySection({ summary, profiles, onChanged }: Props) {
  const [family, setFamily] = useState<Family | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dialog, setDialog] = useState<'profile' | 'invite' | 'manage' | null>(null)
  const toast = useToast()
  const isManager = summary.role === 'MANAGER'

  useEffect(() => {
    let ignore = false
    getFamily(summary.id).then(
      (loaded) => {
        if (!ignore) {
          setFamily(loaded)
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
  }, [summary.id, profiles])

  const offerable = profiles.filter((profile) => !profile.linkedToAccount && profile.accessLevel === 'MANAGE')
  const headingId = `family-${summary.id}`
  const people = profiles.length === 1 ? '1 person' : `${profiles.length} people`
  const members = family ? (family.members.length === 1 ? '1 member' : `${family.members.length} members`) : null

  return (
    <section aria-labelledby={headingId} className="rounded-dialog border border-line bg-surface">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-t-dialog border-b border-line bg-care-panel px-4 py-3 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar
            name={summary.name}
            photoUrl={familyPhotoUrl(summary)}
            className="size-11 bg-sage-tint text-sm font-semibold text-link"
          />
          <div className="min-w-0">
            <h2 id={headingId} className="text-xl font-semibold tracking-tight wrap-anywhere">{summary.name}</h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-body sm:text-sm">
              <span className="tabular-nums">{people}{members && ' · ' + members}</span>
              <Badge tone={isManager ? 'brand' : 'neutral'}>You are a {roleLabel(summary.role).toLowerCase()}</Badge>
            </p>
          </div>
        </div>
        {isManager && (
          <Button variant="ghost" className="min-h-10 text-link" icon={Settings} onClick={() => setDialog('manage')}>
            Manage family
          </Button>
        )}
      </header>

      <div className="space-y-4 p-4 sm:p-5">
        {profiles.length === 0 ? (
          <EmptyState icon={Users} title="No profiles in this family that you can see">
            Use "Add a person" for yourself or someone you look after. Only profiles you have been given access to appear here.
          </EmptyState>
        ) : (
          <ul aria-label={'People in ' + summary.name} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {profiles.map((profile) => (
              <li key={profile.id}>
                <ProfileCard profile={profile} />
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" size="md" icon={UserPlus} onClick={() => setDialog('profile')}>
            Add a person
          </Button>
          {isManager && (
            <Button variant="ghost" size="md" icon={Mail} onClick={() => setDialog('invite')}>
              Invite someone
            </Button>
          )}
        </div>
        <div className="min-w-0">
          <ErrorNote message={error} />
          {!family && !error && (
            <div role="status" className="space-y-3 rounded-card bg-surface p-4 shadow-card">
              <span className="sr-only">Loading members…</span>
              <div aria-hidden="true" className="h-3 w-32 animate-pulse rounded bg-skeleton" />
              <div aria-hidden="true" className="h-8 animate-pulse rounded bg-skeleton" />
            </div>
          )}
          {family && (
            <details className="rounded-card border border-line bg-surface">
              <summary className="cursor-pointer rounded-card px-4 py-3 text-sm font-medium text-link">Family members ({family.members.length})</summary>
              <ul className="divide-y divide-line">
                {family.members.map((member) => (
                  <li key={member.accountId} className="flex items-center gap-3 px-4 py-3">
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-raised text-xs font-semibold text-body"
                    >
                      {initials(member.displayName)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-strong">{member.displayName}</span>
                      <span className="block truncate text-xs text-muted">{member.email}</span>
                    </span>
                    <Badge tone={member.role === 'MANAGER' ? 'brand' : 'neutral'}>{roleLabel(member.role)}</Badge>
                  </li>
                ))}
              </ul>
              <p className="border-t border-line px-4 py-3 text-xs leading-relaxed text-muted">
                Members sign in with their own account. People without one, such as children, are profiles you look after.
              </p>
            </details>
          )}
        </div>
      </div>

      <Dialog open={dialog === 'profile'} title={`Add a person to ${summary.name}`} onClose={() => setDialog(null)}>
        <AddProfileForm
          familyId={summary.id}
          isManager={isManager}
          onCreated={(profile) => {
            setDialog(null)
            toast(`${profile.fullName} added`)
            onChanged()
          }}
        />
      </Dialog>
      <Dialog open={dialog === 'invite'} title={`Invite someone to ${summary.name}`} onClose={() => setDialog(null)}>
        <InviteForm familyId={summary.id} offerable={offerable} />
      </Dialog>
      {isManager && dialog === 'manage' && (
        <ManageFamilyDialog
          open
          summary={summary}
          memberCount={family?.members.length ?? 1}
          profileCount={profiles.length}
          onClose={() => setDialog(null)}
          onChanged={onChanged}
        />
      )}
    </section>
  )
}
