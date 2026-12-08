import { describe, expect, it } from 'vitest'
import { formatDate, formatDateTime, formatInstantDate, formatToday } from './dates'

describe('formatDate', () => {
  it('writes a calendar date with a short month name', () => {
    expect(formatDate('2016-04-12')).toBe('12 Apr 2016')
    expect(formatDate('2025-09-01')).toBe('1 Sep 2025')
    expect(formatDate('2026-12-31')).toBe('31 Dec 2026')
  })

  it('never moves the day, whatever the time zone', () => {
    // No Date object is made for a calendar date, so 1 January stays 1 January everywhere.
    expect(formatDate('2026-01-01')).toBe('1 Jan 2026')
  })

  it('returns anything else unchanged, rather than guessing', () => {
    expect(formatDate('2026-13-01')).toBe('2026-13-01')
    expect(formatDate('not a date')).toBe('not a date')
    expect(formatDate('2026-03-14T10:00:00Z')).toBe('2026-03-14T10:00:00Z')
  })
})

describe('instants', () => {
  it('shows the local date and 24-hour time', () => {
    const local = new Date(2026, 10, 22, 14, 5).toISOString()
    expect(formatInstantDate(local)).toBe('22 Nov 2026')
    expect(formatDateTime(local)).toBe('22 Nov 2026, 14:05')
  })

  it('returns an unreadable value unchanged', () => {
    expect(formatDateTime('soon')).toBe('soon')
  })
})

describe('formatToday', () => {
  it('names the weekday, day, and month', () => {
    expect(formatToday(new Date(2026, 10, 22))).toBe('Sunday 22 November')
    expect(formatToday(new Date(2026, 0, 1))).toBe('Thursday 1 January')
  })
})
