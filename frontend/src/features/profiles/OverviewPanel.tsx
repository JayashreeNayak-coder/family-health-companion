import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight, CalendarDays, FlaskConical, HeartPulse, Info, Phone, Pill, ShieldAlert, Utensils } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { errorMessage } from '../../api/client'
import { listRecords, type RecordItem } from '../../api/records'
import { Badge, SourceBadge } from '../../components/Badge'
import { ErrorNote, Loading } from '../../components/Feedback'
import { formatDate } from '../../dates'
import { Link, profilePath, type ProfileSection } from '../../router'

type ListState = { items: RecordItem[] | null; error: string | null }

/** Loads one record list. Each block loads on its own, so one failure doesn't hide the rest. */
function useRecords(profileId: string, path: string): ListState {
  const [state, setState] = useState<ListState>({ items: null, error: null })

  useEffect(() => {
    let ignore = false
    listRecords(profileId, path).then(
      (page) => {
        if (!ignore) {
          setState({ items: page.items, error: null })
        }
      },
      (failure) => {
        if (!ignore) {
          setState({ items: null, error: errorMessage(failure) })
        }
      },
    )
    return () => {
      ignore = true
    }
  }, [profileId, path])

  return state
}

function text(value: unknown): string | null {
  return value === null || value === undefined || value === '' ? null : String(value)
}

/** Joins the parts that were recorded, skipping missing ones. */
function joined(...parts: unknown[]): string | null {
  const present = parts.map(text).filter((part): part is string => part !== null)
  return present.length > 0 ? present.join(' · ') : null
}

function dateOr(value: unknown, missing = 'Date not recorded'): string {
  return text(value) ? formatDate(String(value)) : missing
}

const STATUS_LABEL: Record<string, string> = { ACTIVE: 'Active', UNKNOWN: 'Status unknown' }

/** The value and unit exactly as recorded. A missing unit stays missing, never guessed. */
export function labValue(item: RecordItem): string {
  const value = text(item.valueNumeric) ?? text(item.valueText)
  if (value === null) {
    return 'Value not recorded'
  }
  const unit = text(item.unit)
  return unit ? `${value} ${unit}` : value
}

/** Keeps the newest result for each test and unit. The list arrives newest first. */
export function latestPerTest(items: RecordItem[], limit = 5): RecordItem[] {
  const seen = new Set<string>()
  const latest: RecordItem[] = []
  for (const item of items) {
    const key = `${String(item.testName).trim().toLowerCase()}|${text(item.unit) ?? ''}`
    if (!seen.has(key)) {
      seen.add(key)
      latest.push(item)
    }
  }
  return latest.slice(0, limit)
}

type BlockProps<T> = {
  profileId: string
  title: string
  icon: LucideIcon
  section: ProfileSection
  linkLabel: string
  state: ListState
  /** Which items to show, from the loaded list. */
  select?: (items: RecordItem[]) => T[]
  empty: string
  render: (item: T) => ReactNode
}

/** One group of records on the overview: a heading with a link to its section, then a list. */
function Block<T extends RecordItem>({
  profileId,
  title,
  icon: Icon,
  section,
  linkLabel,
  state,
  select = (items) => items as T[],
  empty,
  render,
}: BlockProps<T>) {
  const shown = state.items ? select(state.items) : null
  const headingId = `overview-${title.replaceAll(' ', '-').toLowerCase()}`

  return (
    <section aria-labelledby={headingId} className="h-full min-w-0 rounded-card border border-line bg-surface">
      <div className="flex items-center gap-2.5 border-b border-line px-3 py-2.5 sm:px-4">
        <span className={'grid size-8 shrink-0 place-items-center rounded-control text-strong ' +
          (section === 'labs' ? 'bg-lavender-tint' : section === 'medications' ? 'bg-clay-tint' : 'bg-sage-tint')}>
          <Icon aria-hidden="true" className="size-4" />
        </span>
        <h2 id={headingId} className="min-w-0 flex-1 text-sm font-semibold wrap-anywhere text-strong sm:text-base">
          {title}
        </h2>
        <Link
          to={profilePath(profileId, section)}
          className="grid size-9 shrink-0 place-items-center rounded-control text-link hover:bg-raised"
        >
          <span className="sr-only">{linkLabel}</span>
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <div className="px-3 py-2 sm:px-4">
        <ErrorNote message={state.error} />
        {!state.items && !state.error && (
          <div className="pt-2">
            <Loading lines={2} />
          </div>
        )}
        {shown && shown.length === 0 && <p className="py-2 text-sm text-muted">{empty}</p>}
        {shown && shown.length > 0 && (
          <ul className="divide-y divide-line">
            {shown.map((item) => (
              <li key={item.id} className="py-3">
                {render(item)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

/** A record line: the name, an optional value at the right, details, status, and where it came from. */
function Line({
  item,
  title,
  value,
  detail,
  badge,
}: {
  item: RecordItem
  title: string
  value?: ReactNode
  detail?: string | null
  badge?: ReactNode
}) {
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="min-w-0 font-medium break-words text-strong">{title}</p>
        {value && <span className="min-w-0 wrap-anywhere text-strong tabular-nums">{value}</span>}
      </div>
      {detail && <p className="text-sm break-words text-body tabular-nums">{detail}</p>}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {badge}
        {item.sourceType && (
          <SourceBadge quiet sourceType={item.sourceType} sourceDocumentDeletedAt={item.sourceDocumentDeletedAt} />
        )}
      </div>
    </div>
  )
}

/**
 * A read-only summary of what has been recorded for one person (Step 6, D-042). Allergies lead,
 * then two independent columns, so each block is as tall as its content. It only shows records
 * as entered: no judging values, no colour for health status, no suggestions (docs/06 section 8).
 */
export function OverviewPanel({ profileId }: { profileId: string }) {
  const allergies = useRecords(profileId, 'allergies')
  const conditions = useRecords(profileId, 'conditions')
  const medications = useRecords(profileId, 'medications')
  const dietary = useRecords(profileId, 'dietary-restrictions')
  const contacts = useRecords(profileId, 'emergency-contacts')
  const visits = useRecords(profileId, 'visits')
  const labs = useRecords(profileId, 'lab-results')

  return (
    <div className="space-y-4">
      <AllergyBand profileId={profileId} state={allergies} />

      <div className="grid gap-3 sm:grid-cols-2">
        <Block
          profileId={profileId}
          title="Recent visits"
          icon={CalendarDays}
          section="visits"
          linkLabel="Visits and symptoms"
          state={visits}
          select={(items) => items.slice(0, 3)}
          empty="No visits recorded."
          render={(item) => (
            <Line
              item={item}
              title={text(item.reason) ?? 'Doctor visit'}
              value={<span className="text-sm text-body">{dateOr(item.occurredOn)}</span>}
              detail={joined(item.doctorName, item.facility)}
            />
          )}
        />
        <Block
          profileId={profileId}
          title="Latest lab results"
          icon={FlaskConical}
          section="labs"
          linkLabel="Lab results and trends"
          state={labs}
          select={(items) => latestPerTest(items)}
          empty="No lab results recorded."
          render={(item) => (
            <Line
              item={item}
              title={String(item.testName)}
              value={<span className="font-semibold">{labValue(item)}</span>}
              detail={joined(
                dateOr(item.resultOn),
                text(item.referenceRangeAsPrinted) && `Range as printed: ${String(item.referenceRangeAsPrinted)}`,
              )}
            />
          )}
        />
        <Block
          profileId={profileId}
          title="Active medications"
          icon={Pill}
          section="medications"
          linkLabel="Medications and doses"
          state={medications}
          select={(items) => items.filter((item) => item.status === 'ACTIVE')}
          empty="No active medications recorded."
          render={(item) => (
            <Line
              item={item}
              title={String(item.name)}
              value={text(item.dosageAsRecorded)}
              detail={text(item.instructionsAsRecorded)}
            />
          )}
        />
        <Block
          profileId={profileId}
          title="Emergency contacts"
          icon={Phone}
          section="history"
          linkLabel="Open emergency contacts"
          state={contacts}
          empty="No emergency contacts recorded."
          render={(item) => (
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <p className="font-medium text-strong">
                {String(item.name)}
                {text(item.relationship) && <span className="font-normal text-body"> · {String(item.relationship)}</span>}
              </p>
              <a
                href={`tel:${String(item.phone).replace(/[^\d+]/g, '')}`}
                className="text-sm font-medium text-link tabular-nums hover:underline"
              >
                {String(item.phone)}
              </a>
            </div>
          )}
        />
        <Block
          profileId={profileId}
          title="Current conditions"
          icon={HeartPulse}
          section="history"
          linkLabel="Open current conditions"
          state={conditions}
          select={(items) => items.filter((item) => item.status !== 'RESOLVED')}
          empty="No current conditions recorded."
          render={(item) => (
            <Line
              item={item}
              title={String(item.name)}
              detail={text(item.onsetOn) && `Since ${formatDate(String(item.onsetOn))}`}
              badge={
                <Badge tone={item.status === 'ACTIVE' ? 'brand' : 'neutral'}>
                  {STATUS_LABEL[String(item.status)] ?? 'Status unknown'}
                </Badge>
              }
            />
          )}
        />
        <Block
          profileId={profileId}
          title="Diet"
          icon={Utensils}
          section="history"
          linkLabel="Open dietary records"
          state={dietary}
          empty="No dietary restrictions or preferences recorded."
          render={(item) => (
            <Line
              item={item}
              title={String(item.description)}
              badge={<Badge>{item.kind === 'RESTRICTION' ? 'Restriction' : 'Preference'}</Badge>}
            />
          )}
        />
      </div>

      <p className="flex items-start gap-2 text-sm text-muted">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        This overview shows the records entered for this person. It does not provide medical advice.
      </p>
    </div>
  )
}

/**
 * Allergies first and full width, because they matter at any appointment. Set apart by place and
 * a dark edge, not by a warning colour: an allergy is recorded information, not an alert.
 */
function AllergyBand({ profileId, state }: { profileId: string; state: ListState }) {
  const items = state.items
  return (
    <section
      aria-labelledby="overview-allergies"
      className="rounded-card border border-line bg-clay-tint px-4 py-3 sm:px-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-control bg-surface text-strong">
            <ShieldAlert aria-hidden="true" className="size-4" />
          </span>
          <h2 id="overview-allergies" className="font-semibold text-strong">
            Allergies
          </h2>
          {items && items.length > 0 && (
            <span className="rounded-md bg-raised px-1.5 text-xs font-medium text-body tabular-nums">{items.length}</span>
          )}
        </div>
        <Link
          to={profilePath(profileId, 'history')}
          className="text-sm font-medium text-link underline-offset-2 hover:underline"
        >
          Health history
        </Link>
      </div>
      <div className="mt-3">
        <ErrorNote message={state.error} />
        {!items && !state.error && <Loading lines={1} />}
        {items && items.length === 0 && (
          <p className="text-sm text-muted">
            <span>No allergies recorded.</span> That doesn&rsquo;t mean there are none, only that none were entered.
          </p>
        )}
        {items && items.length > 0 && (
          <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <li key={item.id} className="space-y-1">
                <p className="text-base font-semibold break-words text-strong">{String(item.allergen)}</p>
                {joined(item.reactionAsRecorded, item.severityAsRecorded) && (
                  <p className="text-sm break-words text-body">{joined(item.reactionAsRecorded, item.severityAsRecorded)}</p>
                )}
                <SourceBadge quiet sourceType={item.sourceType} sourceDocumentDeletedAt={item.sourceDocumentDeletedAt} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
