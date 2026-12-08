import { ChevronRight, FileText, LockKeyhole, UsersRound } from 'lucide-react'

const people = [
  { name: 'Ananya', initials: 'AR', color: 'bg-sage-tint' },
  { name: 'Meera', initials: 'MR', color: 'bg-clay-tint' },
  { name: 'Dev', initials: 'DR', color: 'bg-lavender-tint' },
]

/** A static example of the workspace, using fictional names and records. */
export function ProductPreview() {
  return (
    <figure aria-label="Example family workspace with three people and a lab report" className="w-full max-w-[21rem] rounded-dialog border border-line bg-surface p-4 text-strong shadow-pop sm:p-5">
      <div className="flex items-center justify-between gap-2 text-sm font-semibold">
        <span className="flex items-center gap-2">
          <UsersRound aria-hidden="true" className="size-4 shrink-0 text-link" /> Rao family
        </span>
        <span className="flex items-center gap-1 rounded-full bg-primary-tint px-2 py-1 text-xs text-link">
          <LockKeyhole aria-hidden="true" className="size-3" /> Private
        </span>
      </div>
      <ul className="my-4 grid grid-cols-3 gap-2 text-center text-xs font-medium sm:my-5">
        {people.map(({ name, initials, color }) => (
          <li key={name}>
            <span aria-hidden="true" className={`mx-auto mb-1.5 grid size-10 place-items-center rounded-full font-semibold sm:size-12 ${color}`}>{initials}</span>
            {name}
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2.5 rounded-control bg-care-panel p-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-control bg-sage-tint text-link">
          <FileText aria-hidden="true" className="size-4" />
        </span>
        <span className="min-w-0 flex-1 text-sm font-semibold">
          Lab report
          <span className="block text-xs font-normal text-body">Meera Rao · 4 Dec 2026</span>
        </span>
        <ChevronRight aria-hidden="true" className="size-4 text-muted" />
      </div>
    </figure>
  )
}
