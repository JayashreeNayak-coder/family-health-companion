/**
 * Dates as people read them: "12 Apr 2016", day first, as is usual in India (D-039). Display only. Forms, the API, and file names
 * keep ISO dates.
 *
 * Built by hand, not with Intl: a date-only value is a calendar date, so it must never move a day
 * with the time zone, and the month names stay the same in every browser (some locales write
 * "Sept").
 */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

/** "2016-04-12" → "12 Apr 2016". Anything that isn't a valid YYYY-MM-DD date comes back as it was. */
export function formatDate(value: string): string {
  const match = ISO_DATE.exec(value)
  if (!match) {
    return value
  }
  const [, year, month, day] = match
  const monthIndex = Number(month) - 1
  if (monthIndex < 0 || monthIndex > 11 || Number(day) < 1 || Number(day) > 31) {
    return value
  }
  return `${Number(day)} ${MONTHS[monthIndex]} ${year}`
}

function parts(instant: string): Date | null {
  const date = new Date(instant)
  return Number.isNaN(date.getTime()) ? null : date
}

/** A moment, such as a creation time, as its date in the viewer's time zone: "22 Nov 2026". */
export function formatInstantDate(instant: string): string {
  const date = parts(instant)
  return date ? `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}` : instant
}

/** A moment with its local time, 24-hour: "22 Nov 2026, 14:05". */
export function formatDateTime(instant: string): string {
  const date = parts(instant)
  if (!date) {
    return instant
  }
  const time = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  return `${formatInstantDate(instant)}, ${time}`
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** Today above the greeting on Home: "Sunday 22 November", in the viewer's time zone. */
export function formatToday(today: Date = new Date()): string {
  return `${WEEKDAYS[today.getDay()]} ${today.getDate()} ${LONG_MONTHS[today.getMonth()]}`
}
