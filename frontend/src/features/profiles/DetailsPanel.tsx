import { Eye } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { errorMessage } from '../../api/client'
import {
  deleteProfile,
  profilePhotoUrl,
  removeProfilePhoto,
  setProfilePhoto,
  updateProfile,
  type Profile,
} from '../../api/profiles'
import { Badge } from '../../components/Badge'
import { buttonClass } from '../../components/Button'
import { Card } from '../../components/Card'
import { PhotoPicker } from '../../components/PhotoPicker'
import { ErrorNote, Missing } from '../../components/Feedback'
import { inputClass } from '../../components/formStyles'
import { useConfirm } from '../../components/Dialog'
import { formatDate } from '../../dates'
import { ACCESS_BADGE } from '../home/ProfileCard'

type Props = {
  profile: Profile
  onSaved: (profile: Profile) => void
  onDeleted: () => void
}

export function DetailsPanel({ profile, onSaved, onDeleted }: Props) {
  const [fullName, setFullName] = useState(profile.fullName)
  const [dateOfBirth, setDateOfBirth] = useState(profile.dateOfBirth ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirm, confirmDialog] = useConfirm()
  const canEdit = profile.accessLevel !== 'VIEW'

  async function handleSave(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      onSaved(
        await updateProfile(profile.id, {
          fullName,
          dateOfBirth: dateOfBirth || null,
          version: profile.version,
        }),
      )
    } catch (failure) {
      setError(errorMessage(failure))
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    const confirmed = await confirm({
      title: `Delete ${profile.fullName}?`,
      message: `This permanently deletes ${profile.fullName} and all of their records and documents. It can't be undone.`,
      confirmLabel: 'Delete profile',
    })
    if (!confirmed) {
      return
    }
    setBusy(true)
    setError(null)
    try {
      await deleteProfile(profile.id)
      onDeleted()
    } catch (failure) {
      setError(errorMessage(failure))
      setBusy(false)
    }
  }

  const access = ACCESS_BADGE[profile.accessLevel]
  const about = (
    <dl className="divide-y divide-line text-sm">
      <div className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
        <dt className="text-muted">Your access</dt>
        <dd>
          <Badge tone={access.tone}>{access.label}</Badge>
        </dd>
      </div>
      <div className="flex items-center justify-between gap-3 py-2.5">
        <dt className="text-muted">Account</dt>
        <dd className="text-strong">{profile.linkedToAccount ? 'Has own account' : 'No account of their own'}</dd>
      </div>
      <div className="flex items-center justify-between gap-3 py-2.5 last:pb-0">
        <dt className="text-muted">Looked after by the family</dt>
        <dd className="text-strong">{profile.dependent ? 'Yes, a dependent' : 'No'}</dd>
      </div>
    </dl>
  )

  if (!canEdit) {
    return (
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card title="Details">
          <dl className="text-sm">
            <dt className="text-muted">Date of birth</dt>
            <dd className="mt-0.5 text-base text-strong">
              {profile.dateOfBirth ? formatDate(profile.dateOfBirth) : <Missing />}
            </dd>
          </dl>
          <p className="mt-4 flex items-start gap-2 rounded-control bg-raised px-3 py-2.5 text-sm text-body">
            <Eye aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>You have view-only access to this profile.</span>
          </p>
        </Card>
        <Card title="About this profile">{about}</Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {confirmDialog}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card title="Personal details" description="Shown to everyone who can see this profile.">
          <form onSubmit={handleSave} className="space-y-5">
            <label className="block text-sm font-medium text-strong">
              Full name
              <input
                className={inputClass}
                value={fullName}
                required
                maxLength={200}
                onChange={(event) => setFullName(event.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-strong">
              Date of birth (optional)
              <input
                type="date"
                className={inputClass}
                value={dateOfBirth}
                onChange={(event) => setDateOfBirth(event.target.value)}
              />
            </label>
            <ErrorNote message={error} />
            <div className="flex justify-end border-t border-line pt-4">
              <button type="submit" disabled={busy} className={buttonClass('primary', 'md')}>
                Save details
              </button>
            </div>
          </form>
        </Card>
        <div className="space-y-6">
          <Card title="Photo" description="Shown beside this person's name.">
            <PhotoPicker
              name={profile.fullName}
              photoUrl={profilePhotoUrl(profile)}
              onUpload={async (file) => onSaved(await setProfilePhoto(profile.id, file))}
              onRemove={async () => onSaved(await removeProfilePhoto(profile.id))}
            />
          </Card>
          <Card title="About this profile">{about}</Card>
        </div>
      </div>

      {profile.accessLevel === 'MANAGE' && (
        <section
          aria-labelledby="delete-profile"
          className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-danger/30 px-5 py-4"
        >
          <div className="max-w-xl">
            <h2 id="delete-profile" className="font-semibold text-strong">
              Delete this profile
            </h2>
            <p className="mt-1 text-sm text-body">
              Removes {profile.fullName} and all of their records and documents for everyone. It can&rsquo;t be undone.
            </p>
          </div>
          <button type="button" disabled={busy} onClick={handleDelete} className={buttonClass('danger', 'sm')}>
            Delete profile
          </button>
        </section>
      )}
    </div>
  )
}
