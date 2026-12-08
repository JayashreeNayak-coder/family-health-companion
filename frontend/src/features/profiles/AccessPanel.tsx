import { Lock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { errorMessage } from '../../api/client'
import { getFamily, type FamilyMember } from '../../api/families'
import { deleteGrant, listGrants, putGrant, type AccessLevel, type Grant, type Profile } from '../../api/profiles'
import { buttonClass } from '../../components/Button'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { initials } from '../shell/initials'
import { ErrorNote, Loading } from '../../components/Feedback'
import { compactSelectClass, inputClass } from '../../components/formStyles'

const LEVELS: { value: AccessLevel; label: string }[] = [
  { value: 'VIEW', label: 'View' },
  { value: 'EDIT', label: 'Edit' },
  { value: 'MANAGE', label: 'Manage' },
]

export function AccessPanel({ profile }: { profile: Profile }) {
  const [grants, setGrants] = useState<Grant[] | null>(null)
  const [members, setMembers] = useState<FamilyMember[]>([])
  const [error, setError] = useState<string | null>(null)

  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let ignore = false
    Promise.all([listGrants(profile.id), getFamily(profile.familyId)]).then(
      ([loadedGrants, family]) => {
        if (!ignore) {
          setGrants(loadedGrants)
          setMembers(family.members)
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
  }, [profile.id, profile.familyId, revision])

  async function run(action: () => Promise<unknown>) {
    setError(null)
    try {
      await action()
      setRevision((current) => current + 1)
    } catch (failure) {
      setError(errorMessage(failure))
    }
  }

  if (!grants) {
    return error ? <ErrorNote message={error} /> : <Loading lines={3} />
  }

  const others = members.filter((member) => !grants.some((g) => g.accountId === member.accountId))

  return (
    <Card title="Who can see this profile">
      <p className="flex items-start gap-2 rounded-control bg-raised px-3 py-2.5 text-sm text-body">
        <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
        <span>Being in the family gives no access. Only the people listed here can see these records.</span>
      </p>
      <ErrorNote message={error} />
      <ul className="mt-4 divide-y divide-line">
        {grants.map((grant) => (
          <li key={grant.accountId} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-sage-tint text-xs font-semibold text-link"
              >
                {initials(grant.displayName)}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium text-strong">{grant.displayName}</span>
                <span className="block truncate text-sm text-muted">{grant.email}</span>
              </span>
            </span>
            {grant.linkedAccount ? (
              <Badge tone="brand">Owner · manage</Badge>
            ) : (
              <span className="flex items-center gap-2">
                <select
                  aria-label={`Access for ${grant.displayName}`}
                  className={compactSelectClass}
                  value={grant.level}
                  onChange={(event) =>
                    void run(() =>
                      putGrant(profile.id, grant.accountId, event.target.value as AccessLevel),
                    )
                  }
                >
                  {LEVELS.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={buttonClass('danger', 'sm')}
                  onClick={() => void run(() => deleteGrant(profile.id, grant.accountId))}
                >
                  Remove
                </button>
              </span>
            )}
          </li>
        ))}
      </ul>
      {others.length > 0 && (
        <label className="mt-4 block border-t border-line pt-4 text-sm font-medium text-strong">
          Give view access to
          <select
            className={inputClass}
            value=""
            onChange={(event) => void run(() => putGrant(profile.id, event.target.value, 'VIEW'))}
          >
            <option value="">Choose a family member</option>
            {others.map((member) => (
              <option key={member.accountId} value={member.accountId}>
                {member.displayName}
              </option>
            ))}
          </select>
        </label>
      )}
    </Card>
  )
}
