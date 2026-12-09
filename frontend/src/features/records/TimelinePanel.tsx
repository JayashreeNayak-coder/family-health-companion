import type { LucideIcon } from 'lucide-react'
import { CalendarDays, FileText, FlaskConical, HeartPulse, Pill, Thermometer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { errorMessage } from '../../api/client'
import { getTimeline, type Timeline, type TimelineEntry, type TimelineType } from '../../api/timeline'
import { SourceBadge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { EmptyState, ErrorNote, Loading } from '../../components/Feedback'
import { inputClass } from '../../components/formStyles'
import { TogglePill } from '../../components/TogglePill'
import { formatDate } from '../../dates'

const TYPES: { value: TimelineType; label: string; singular: string; icon: LucideIcon }[] = [
  { value: 'CONDITION', label: 'Conditions', singular: 'Condition', icon: HeartPulse },
  { value: 'VISIT', label: 'Visits', singular: 'Visit', icon: CalendarDays },
  { value: 'SYMPTOM', label: 'Symptoms', singular: 'Symptom', icon: Thermometer },
  { value: 'MEDICATION', label: 'Medications', singular: 'Medication', icon: Pill },
  { value: 'LAB_RESULT', label: 'Lab results', singular: 'Lab result', icon: FlaskConical },
]

/** A type this screen doesn't know yet is shown neutrally, never as another type. */
const UNKNOWN_TYPE = { label: 'Records', singular: 'Record', icon: FileText }

function typeOf(type: TimelineType) {
  return TYPES.find((candidate) => candidate.value === type) ?? UNKNOWN_TYPE
}

/** "March 2026" from 2026-03-14, without time zone shifts. */
export function monthLabel(date: string): string {
  const [year, month] = date.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

/** Splits dated entries, already newest first, into runs that share a month. */
export function byMonth(entries: TimelineEntry[]): { month: string; entries: TimelineEntry[] }[] {
  const groups: { month: string; entries: TimelineEntry[] }[] = []
  for (const entry of entries) {
    const month = entry.date ? monthLabel(entry.date) : 'Date unknown'
    const last = groups[groups.length - 1]
    if (last && last.month === month) {
      last.entries.push(entry)
    } else {
      groups.push({ month, entries: [entry] })
    }
  }
  return groups
}

function Entry({ entry }: { entry: TimelineEntry }) {
  const type = typeOf(entry.type)
  const Icon = type.icon
  return (
    <li className="relative grid grid-cols-[5.5rem_2rem_minmax(0,1fr)] gap-x-3 pb-6 last:pb-0 sm:grid-cols-[7rem_2rem_minmax(0,1fr)]">
      <span className="pt-1.5 text-right text-xs leading-snug text-muted tabular-nums">
        {entry.date && (
          <span>
            {formatDate(entry.date)}
            {entry.time ? `, ${entry.time}` : ''}
          </span>
        )}
      </span>
      <span
        aria-hidden="true"
        className="relative z-10 grid size-8 place-items-center rounded-full bg-surface text-link ring-1 ring-line"
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 pt-1">
        <span className="label-caps text-[0.6875rem]">{type.singular}</span>
        <p className="mt-0.5 font-semibold break-words text-strong">{entry.title}</p>
        {entry.detail && <p className="mt-0.5 text-sm break-words text-body">{entry.detail}</p>}
        <div className="mt-1">
          <SourceBadge quiet sourceType={entry.sourceType} sourceDocumentDeletedAt={entry.sourceDocumentDeletedAt} />
        </div>
      </div>
    </li>
  )
}

function EntryList({ entries }: { entries: TimelineEntry[] }) {
  return (
    <ol className="relative before:absolute before:top-3 before:bottom-3 before:left-[calc(5.5rem+0.75rem+1rem)] before:w-px before:bg-line sm:before:left-[calc(7rem+0.75rem+1rem)]">
      {entries.map((entry) => (
        <Entry key={`${entry.type}-${entry.id}`} entry={entry} />
      ))}
    </ol>
  )
}

export function TimelinePanel({ profileId }: { profileId: string }) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [types, setTypes] = useState<TimelineType[]>([])
  const [timeline, setTimeline] = useState<Timeline | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false
    getTimeline(profileId, { from, to, types }).then(
      (loaded) => {
        if (!ignore) {
          setTimeline(loaded)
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
  }, [profileId, from, to, types])

  function toggle(type: TimelineType) {
    setTypes((current) =>
      current.includes(type) ? current.filter((item) => item !== type) : [...current, type],
    )
  }

  const filtered = from !== '' || to !== '' || types.length > 0

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside aria-label="Timeline filters" className="space-y-4 rounded-card border border-line bg-care-panel p-5 lg:sticky lg:top-20">
        <h2 className="font-semibold text-strong">Filter</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <label className="block text-sm font-medium text-strong">
            From
            <input type="date" className={inputClass} value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label className="block text-sm font-medium text-strong">
            To
            <input type="date" className={inputClass} value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
        </div>
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="mb-2 text-sm font-medium text-strong">
            Show only <span className="font-normal text-muted">(none selected shows all)</span>
          </legend>
          {TYPES.map((type) => (
            <TogglePill
              key={type.value}
              label={type.label}
              checked={types.includes(type.value)}
              onChange={() => toggle(type.value)}
            />
          ))}
        </fieldset>
        {filtered && (
          <Button
            variant="ghost"
            onClick={() => {
              setFrom('')
              setTo('')
              setTypes([])
            }}
          >
            Clear filters
          </Button>
        )}
      </aside>

        <section aria-labelledby="timeline-title" className="rounded-card border border-line bg-surface p-5 shadow-card sm:px-6">
        <h2 id="timeline-title" className="text-lg font-semibold text-strong">
          Timeline
        </h2>
        <p className="mt-1 text-sm text-body">Conditions, visits, symptoms, medications, and lab results, newest first.</p>
        <div className="mt-6">
          <ErrorNote message={error} />
          {!timeline && !error && <Loading />}
          {timeline && timeline.entries.length === 0 && timeline.dateUnknown.length === 0 && (
            <EmptyState icon={CalendarDays} title="No records to show.">
              {filtered ? 'Nothing matches these filters.' : 'Records with a date appear here as they are added.'}
            </EmptyState>
          )}
          {timeline && timeline.entries.length > 0 && (
            <div className="space-y-8">
              {byMonth(timeline.entries).map((group) => (
                <section key={group.month} aria-label={group.month}>
                  <h3 className="label-caps mb-4 border-b border-line pb-2">{group.month}</h3>
                  <EntryList entries={group.entries} />
                </section>
              ))}
            </div>
          )}
          {timeline && timeline.dateUnknown.length > 0 && (
            <section aria-label="Date unknown" className="mt-8">
              <h3 className="label-caps mb-4 border-b border-line pb-2">Date unknown</h3>
              <EntryList entries={timeline.dateUnknown} />
            </section>
          )}
        </div>
      </section>
    </div>
  )
}
