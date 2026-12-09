import { Avatar } from '../../components/Avatar'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { useId } from 'react'
import { profilePhotoUrl, type AccessLevel, type Profile } from '../../api/profiles'
import { Badge, type BadgeTone } from '../../components/Badge'
import { formatDate } from '../../dates'
import { Link, profilePath } from '../../router'

/** Age in whole years, or months under one year, from a YYYY-MM-DD date. Null if unknown. */
export function ageText(dateOfBirth: string | null, today: Date = new Date()): string | null {
  if (!dateOfBirth) {
    return null
  }
  const [year, month, day] = dateOfBirth.split('-').map(Number)
  if (!year || !month || !day) {
    return null
  }
  let months = (today.getFullYear() - year) * 12 + (today.getMonth() + 1 - month)
  if (today.getDate() < day) {
    months -= 1
  }
  if (months < 0) {
    return null
  }
  if (months < 12) {
    return months === 1 ? '1 month' : `${months} months`
  }
  const years = Math.floor(months / 12)
  return years === 1 ? '1 year' : `${years} years`
}

export const ACCESS_BADGE: Record<AccessLevel, { label: string; tone: BadgeTone }> = {
  MANAGE: { label: 'You manage', tone: 'brand' },
  EDIT: { label: 'You can edit', tone: 'info' },
  VIEW: { label: 'View only', tone: 'neutral' },
}

/**
 * One person on Home (Step 5). The link is the name, so its accessible name matches what is read
 * aloud (WCAG 2.5.3); an overlay stretches it over the card so the whole card can be clicked.
 * Shows who the person is and your access, never health details.
 */
export function ProfileCard({ profile }: { profile: Profile }) {
  const actionId = useId()
  const age = ageText(profile.dateOfBirth)
  const access = ACCESS_BADGE[profile.accessLevel]

  return (
    <div className="group relative flex h-full flex-col gap-3 rounded-card border border-line bg-surface p-4 transition has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-primary hover:border-primary/45 hover:shadow-card">
      <div className="flex items-start gap-3">
        <Avatar
          name={profile.fullName}
          photoUrl={profilePhotoUrl(profile)}
          className="size-10 bg-sage-tint text-sm font-semibold text-link"
        />
        <div className="min-w-0 flex-1">
          <Link
            to={profilePath(profile.id)}
            aria-describedby={actionId}
            className="block font-semibold wrap-anywhere text-strong group-hover:text-link after:absolute after:inset-0 after:rounded-card focus-visible:outline-none"
          >
            {profile.fullName}
          </Link>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <Badge tone={access.tone}>{access.label}</Badge>
            {profile.dependent && <Badge>Dependent</Badge>}
            {profile.linkedToAccount && <Badge>Has own account</Badge>}
          </div>
        </div>
        <ChevronRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
      </div>
      <p className="flex-1 text-sm text-body tabular-nums">
        {age ?? 'Age not recorded'}
        {age && profile.dateOfBirth && (
          <span className="text-muted"> · born {formatDate(profile.dateOfBirth)}</span>
        )}
      </p>
      <div id={actionId} className="flex items-center justify-between gap-2 border-t border-line pt-3 text-sm font-semibold text-link">
        Open health profile
        <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </div>
    </div>
  )
}
