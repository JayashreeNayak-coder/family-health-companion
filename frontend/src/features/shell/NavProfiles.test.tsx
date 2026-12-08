import { render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { FamilySummary } from '../../api/families'
import type { Profile } from '../../api/profiles'
import { App } from '../../App'
import { page, stubApi } from '../../test/stubApi'
import { groupProfiles } from './NavProfiles'

const account = { id: 'a1', email: 'sam@example.test', displayName: 'Sam Synthetic' }
const family = (id: string, name: string) => ({ id, name, role: 'MANAGER', photoUpdatedAt: null, version: 0 }) as FamilySummary
const person = (id: string, familyId: string, fullName: string) =>
  ({ id, familyId, fullName, dateOfBirth: null, dependent: false, linkedToAccount: false, accessLevel: 'MANAGE', photoUpdatedAt: null, version: 0 }) as Profile

describe('groupProfiles', () => {
  it('groupsPeopleByFamilyThenSharedProfiles', () => {
    const groups = groupProfiles(
      [person('p1', 'f1', 'Asha'), person('p2', 'f2', 'Ravi'), person('p3', 'f9', 'Grandma')],
      [family('f1', 'Rao Family'), family('f2', 'Second Family'), family('f3', 'Empty Family')],
    )
    expect(groups.map((group) => [group.label, group.profiles.map((profile) => profile.fullName)])).toEqual([
      ['Rao Family', ['Asha']],
      ['Second Family', ['Ravi']],
      ['Shared with you', ['Grandma']],
    ])
  })

  it('fallsBackToOnePeopleGroupWithoutFamilyNames', () => {
    expect(groupProfiles([person('p1', 'f1', 'Asha')], []).map((group) => group.label)).toEqual(['People'])
    expect(groupProfiles([], [])).toEqual([])
  })
})

describe('Sidebar', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('labelsPeopleWithTheirFamilyAndShowsTheAccount', async () => {
    stubApi({
      'GET /auth/me': { status: 200, body: account },
      'GET /families?size=100': page([family('f1', 'Synthetic Family')]),
      'GET /profiles?size=100': page([person('p1', 'f1', 'Child Synthetic')]),
      'GET /families/f1': { status: 200, body: { ...family('f1', 'Synthetic Family'), members: [] } },
    })

    render(<App />)

    const nav = await screen.findByRole('navigation', { name: 'Main' })
    expect(await within(nav).findByRole('heading', { name: 'Synthetic Family' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'Child Synthetic' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Theme' })).toBeInTheDocument()
    expect(screen.getAllByText('sam@example.test').length).toBeGreaterThan(0)
  })
})
