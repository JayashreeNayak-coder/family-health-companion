import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page, problem, stubApi } from '../../test/stubApi'
import { Dashboard } from './Dashboard'

const family = { id: 'f1', name: 'Synthetic Family', role: 'MANAGER', photoUpdatedAt: null, version: 0 }
const child = {
  id: 'p1',
  familyId: 'f1',
  fullName: 'Child Synthetic',
  dateOfBirth: '2016-04-12',
  dependent: true,
  linkedToAccount: false,
  accessLevel: 'MANAGE',
  photoUpdatedAt: null,
  version: 0,
}

describe('Dashboard states (Step 5)', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('triesAgainAfterAnError', async () => {
    stubApi({
      'GET /families?size=100': [problem(500, 'INTERNAL_ERROR', 'Something went wrong'), page([])],
    })
    render(<Dashboard />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('heading', { name: 'No profiles yet' })).toBeInTheDocument()
  })

  it('showsAFamilyWithItsCountsPeopleAndQuickActions', async () => {
    stubApi({
      'GET /families?size=100': page([family]),
      'GET /profiles?size=100': page([child]),
      'GET /families/f1': {
        status: 200,
        body: { ...family, members: [{ accountId: 'a1', displayName: 'Sam Synthetic', email: 'sam@example.test', role: 'MANAGER' }] },
      },
    })
    render(<Dashboard />)

    const section = await screen.findByRole('region', { name: 'Synthetic Family' })
    expect(await within(section).findByText('1 person · 1 member')).toBeInTheDocument()
    const card = within(section).getByRole('link', { name: 'Child Synthetic' }).closest('li')!
    expect(card).toHaveTextContent('born 12 Apr 2016')
    expect(card).toHaveTextContent('Dependent')

    const actions = screen.getByRole('list', { name: 'Quick actions' })
    expect(within(actions).getByRole('link', { name: /Meal ideas/ })).toHaveAttribute('href', '/meals')
    fireEvent.click(within(actions).getByRole('button', { name: /Join with a code/ }))
    expect(screen.getByRole('dialog', { name: 'Join a family' })).toBeInTheDocument()
  })
})
