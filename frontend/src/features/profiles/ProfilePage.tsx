import { Avatar } from '../../components/Avatar'
import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '../../api/client'
import { getProfile, profilePhotoUrl, type Profile } from '../../api/profiles'
import { ChevronRight, Pencil, ScanLine } from 'lucide-react'
import { Badge } from '../../components/Badge'
import { buttonClass } from '../../components/Button'
import { useDocumentTitle } from '../../components/useDocumentTitle'
import { ErrorNote, Loading } from '../../components/Feedback'
import { Link, navigate, profilePath, type ProfileSection } from '../../router'
import { ACCESS_BADGE, ageText } from '../home/ProfileCard'
import { useNavProfiles } from '../shell/NavProfiles'
import { DocumentsPanel } from '../documents/DocumentsPanel'
import { EmergencyCardPanel } from '../emergencyCard/EmergencyCardPanel'
import { MedicationsPanel } from '../medication/MedicationsPanel'
import { LabTrendsPanel } from '../records/LabTrendsPanel'
import { RecordSection } from '../records/RecordSection'
import {
  ALLERGIES,
  CONDITIONS,
  CONTACTS,
  DIETARY,
  FOOD_LOG,
  LAB_RESULTS,
  SYMPTOMS,
  VISITS,
  type ResourceConfig,
} from '../records/resources'
import { TimelinePanel } from '../records/TimelinePanel'
import { SummariesPanel } from '../summaries/SummariesPanel'
import { ProfileSectionsNav } from './ProfileSectionsNav'
import { AccessPanel } from './AccessPanel'
import { DetailsPanel } from './DetailsPanel'
import { OverviewPanel } from './OverviewPanel'
import { formatDate } from '../../dates'

type Tab = { id: ProfileSection; label: string }

const BASE_TABS: Tab[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'details', label: 'Details' },
  { id: 'history', label: 'Health history' },
  { id: 'visits', label: 'Visits and symptoms' },
  { id: 'medications', label: 'Medications' },
  { id: 'labs', label: 'Lab results' },
  { id: 'food', label: 'Food log' },
  { id: 'documents', label: 'Documents' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'summaries', label: 'Summaries' },
]

const SECTIONS: Record<string, ResourceConfig[]> = {
  history: [CONDITIONS, ALLERGIES, DIETARY, CONTACTS],
  visits: [VISITS, SYMPTOMS],
  food: [FOOD_LOG],
}

type Props = {
  profileId: string
  /** The open tab, from the page address. */
  section: ProfileSection
}

export function ProfilePage({ profileId, section: tab }: Props) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { reload: reloadNav, families } = useNavProfiles()

  const load = useCallback(() => {
    return getProfile(profileId).then(setProfile, (failure) => setError(errorMessage(failure)))
  }, [profileId])

  useEffect(() => {
    void load()
  }, [load])

  const tabs = BASE_TABS.concat(
    profile?.accessLevel === 'MANAGE'
      ? [
          { id: 'emergency-card', label: 'Emergency card' },
          { id: 'access', label: 'Access' },
        ]
      : [],
  )

  // The Emergency card and Access tabs exist only for managers. Anyone else at its address sees the overview.
  const shown: ProfileSection = profile && !tabs.some((item) => item.id === tab) ? 'overview' : tab

  useDocumentTitle(profile?.fullName ?? 'Profile', tabs.find((item) => item.id === shown)?.label)

  function handleSaved(saved: Profile) {
    setProfile(saved)
    reloadNav()
  }

  function handleDeleted() {
    reloadNav()
    navigate('/', { replace: true })
  }

  const familyName = profile ? families.find((family) => family.id === profile.familyId)?.name : undefined

  return (
    <div className="space-y-4 sm:space-y-5">
      <nav aria-label="Breadcrumb">
        <ol className="flex min-w-0 items-center gap-1 text-sm text-body">
          <li>
            <Link to="/" className="rounded hover:text-link hover:underline">
              Home
            </Link>
          </li>
          {familyName && (
            <li className="flex min-w-0 items-center gap-1">
              <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted" />
              <span className="truncate">{familyName}</span>
            </li>
          )}
          <li className="flex min-w-0 items-center gap-1">
            <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted" />
            <span className="truncate font-medium text-strong" aria-current="page">
              {profile?.fullName ?? 'Profile'}
            </span>
          </li>
        </ol>
      </nav>
      <ErrorNote message={error} />
      {!profile && !error && <Loading />}
      {profile && (
        <>
          <ProfileHeader profile={profile} familyName={familyName} section={shown} />
          <ProfileSectionsNav profileId={profile.id} tabs={tabs} current={shown} />
          {shown === 'overview' && <OverviewPanel profileId={profile.id} />}
          {shown === 'details' && (
            <DetailsPanel profile={profile} onSaved={handleSaved} onDeleted={handleDeleted} />
          )}
          {SECTIONS[shown]?.map((resource) => (
            <RecordSection
              key={resource.path}
              profileId={profile.id}
              canEdit={profile.accessLevel !== 'VIEW'}
              resource={resource}
            />
          ))}
          {shown === 'medications' && (
            <MedicationsPanel profileId={profile.id} canEdit={profile.accessLevel !== 'VIEW'} />
          )}
          {shown === 'labs' && (
            <>
              {/* The trend first, then every result (D-043). */}
              <LabTrendsPanel profileId={profile.id} />
              <RecordSection profileId={profile.id} canEdit={profile.accessLevel !== 'VIEW'} resource={LAB_RESULTS} />
            </>
          )}
          {shown === 'documents' && (
            <DocumentsPanel
              profileId={profile.id}
              canEdit={profile.accessLevel !== 'VIEW'}
              canManage={profile.accessLevel === 'MANAGE'}
            />
          )}
          {shown === 'timeline' && <TimelinePanel profileId={profile.id} />}
          {shown === 'summaries' && (
            <SummariesPanel profileId={profile.id} name={profile.fullName} canEdit={profile.accessLevel !== 'VIEW'} />
          )}
          {shown === 'emergency-card' && <EmergencyCardPanel profileId={profile.id} />}
          {shown === 'access' && <AccessPanel profile={profile} />}
        </>
      )}
    </div>
  )
}

function ProfileHeader({ profile, familyName, section }: { profile: Profile; familyName?: string; section: ProfileSection }) {
  const age = ageText(profile.dateOfBirth)
  const access = ACCESS_BADGE[profile.accessLevel]

  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-dialog border border-line bg-care-panel p-4 sm:p-5">
      <Avatar
        name={profile.fullName}
        photoUrl={profilePhotoUrl(profile)}
        className="size-12 bg-clay-tint text-base font-semibold text-strong sm:size-16 sm:text-xl"
      />
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-[560] tracking-[-0.045em] wrap-anywhere">{profile.fullName}</h1>
        {familyName && <p className="mt-0.5 text-sm wrap-anywhere text-body">{familyName}</p>}
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-body">
          <span className="tabular-nums">
            {profile.dateOfBirth ? (
              <>
                {age && <span className="whitespace-nowrap">{age} · </span>}
                <span className="whitespace-nowrap">Born {formatDate(profile.dateOfBirth)}</span>
              </>
            ) : (
              'Date of birth not recorded'
            )}
          </span>
          <span className="flex flex-wrap gap-1.5">
            <Badge tone={access.tone}>{access.label}</Badge>
            {profile.dependent && <Badge>Dependent</Badge>}
            {profile.linkedToAccount && <Badge>Has own account</Badge>}
          </span>
        </p>
      </div>
      <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end">
        {profile.accessLevel === 'MANAGE' && section !== 'emergency-card' && (
          <Link to={profilePath(profile.id, 'emergency-card')} className={buttonClass('secondary', 'sm')}>
            <ScanLine aria-hidden="true" className="size-4" /> Emergency card
          </Link>
        )}
        {profile.accessLevel !== 'VIEW' && section !== 'details' && (
          <Link to={profilePath(profile.id, 'details')} className={buttonClass('ghost', 'sm')}>
            <Pencil aria-hidden="true" className="size-4" /> Edit details
          </Link>
        )}
      </div>
    </header>
  )
}
