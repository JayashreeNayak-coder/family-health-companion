/**
 * Small illustrations for the landing page and onboarding (Step 4). Drawn with theme colours
 * (fill-* and stroke-* classes), so they follow light and dark. Decorative: the text beside
 * each one says the same thing.
 */
const svgProps = { viewBox: '0 0 240 180', 'aria-hidden': true, focusable: false, className: 'h-auto w-full' } as const

/** Records, visits, and documents gathered in one place. */
export function RecordsTogetherArt() {
  return (
    <svg {...svgProps}>
      <rect x="28" y="46" width="184" height="116" rx="14" className="fill-sage-tint" />
      <path d="M28 60a14 14 0 0 1 14-14h50l12 14h94a14 14 0 0 1 14 14" className="fill-sage-tint" />
      <g transform="rotate(-8 92 92)">
        <rect x="56" y="30" width="72" height="92" rx="8" className="fill-surface stroke-line" strokeWidth="1.5" />
        <rect x="68" y="46" width="40" height="6" rx="3" className="fill-line" />
        <rect x="68" y="60" width="48" height="5" rx="2.5" className="fill-line" />
        <rect x="68" y="72" width="32" height="5" rx="2.5" className="fill-line" />
      </g>
      <g transform="rotate(6 150 90)">
        <rect x="112" y="24" width="76" height="96" rx="8" className="fill-surface stroke-line" strokeWidth="1.5" />
        <path d="M126 92 L140 78 L152 86 L172 62" className="fill-none stroke-primary" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="126" y="40" width="44" height="6" rx="3" className="fill-line" />
      </g>
      <rect x="28" y="104" width="184" height="58" rx="14" className="fill-sage-tint" />
      <circle cx="186" cy="132" r="15" className="fill-clay-tint" />
      <path
        d="M186 140s-8-4.6-8-10a4.4 4.4 0 0 1 8-2.6 4.4 4.4 0 0 1 8 2.6c0 5.4-8 10-8 10z"
        className="fill-clay"
      />
      <rect x="48" y="122" width="64" height="7" rx="3.5" className="fill-surface" />
      <rect x="48" y="136" width="44" height="7" rx="3.5" className="fill-surface" />
    </svg>
  )
}

/** One family, a profile for each person, and access chosen per person. */
export function FamilyProfilesArt() {
  const people = [
    { x: 52, y: 128, cls: 'fill-clay-tint' },
    { x: 120, y: 142, cls: 'fill-sage-tint' },
    { x: 188, y: 128, cls: 'fill-info-bg' },
  ]
  return (
    <svg {...svgProps}>
      {people.map((person) => (
        <path
          key={person.x}
          d={`M120 64 L${person.x} ${person.y - 22}`}
          className="stroke-line"
          strokeWidth="2"
          strokeDasharray="4 5"
        />
      ))}
      <circle cx="120" cy="52" r="30" className="fill-primary-tint" />
      <path d="M104 62c2-8 8-12 16-12s14 4 16 12" className="fill-none stroke-primary" strokeWidth="3" strokeLinecap="round" />
      <circle cx="120" cy="40" r="8" className="fill-primary" />
      {people.map((person) => (
        <g key={`p${person.x}`}>
          <circle cx={person.x} cy={person.y - 8} r="22" className={person.cls} />
          <circle cx={person.x} cy={person.y - 14} r="6" className="fill-surface" />
          <path
            d={`M${person.x - 10} ${person.y + 2}c1.5-6 5-9 10-9s8.5 3 10 9`}
            className="fill-surface"
          />
          <rect x={person.x - 18} y={person.y + 20} width="36" height="10" rx="5" className="fill-surface stroke-line" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  )
}

/** Lab results over time, the timeline, and a draft to review. */
export function UnderstandArt() {
  return (
    <svg {...svgProps}>
      <rect x="24" y="26" width="132" height="112" rx="12" className="fill-surface stroke-line" strokeWidth="1.5" />
      <path d="M40 58h100M40 84h100M40 110h100" className="stroke-line" strokeWidth="1" />
      <path d="M44 104 L72 92 L100 98 L134 70" className="fill-none stroke-primary" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {[
        [44, 104],
        [72, 92],
        [100, 98],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="4" className="fill-surface stroke-primary" strokeWidth="2.5" />
      ))}
      <circle cx="134" cy="70" r="5" className="fill-primary" />
      <rect x="40" y="38" width="44" height="7" rx="3.5" className="fill-line" />
      <path d="M182 34v112" className="stroke-line" strokeWidth="2" />
      {[46, 82, 118].map((y, index) => (
        <g key={y}>
          <circle cx="182" cy={y} r="7" className={index === 0 ? 'fill-primary' : 'fill-sage-tint stroke-sage'} strokeWidth="2" />
          <rect x="196" y={y - 4} width={index === 1 ? 26 : 34} height="8" rx="4" className="fill-line" />
        </g>
      ))}
      <rect x="54" y="126" width="88" height="34" rx="10" className="fill-clay-tint" />
      <path d="M70 143l3-6 3 6 6 3-6 3-3 6-3-6-6-3z" className="fill-clay" />
      <rect x="88" y="139" width="40" height="7" rx="3.5" className="fill-surface" />
    </svg>
  )
}
