import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from '../../App'
import { page, stubApi } from '../../test/stubApi'
import { ProfileSectionsNav } from './ProfileSectionsNav'

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'details', label: 'Details' },
  { id: 'history', label: 'Health history' },
  { id: 'timeline', label: 'Timeline' },
] as const

describe('ProfileSectionsNav', () => {
  it('keeps core links visible and puts other sections under More', () => {
    render(<ProfileSectionsNav profileId="p1" tabs={[...tabs]} current="history" />)

    const nav = screen.getByRole('navigation', { name: 'Profile sections' })
    expect(within(nav).getByRole('link', { name: 'Health history' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).queryByRole('link', { name: 'Timeline' })).not.toBeInTheDocument()

    fireEvent.click(within(nav).getByRole('button', { name: 'More' }))
    expect(within(nav).getByRole('link', { name: 'Timeline' })).toHaveAttribute('href', '/profiles/p1/timeline')
  })

  it('closes More after choosing a section and preserves keyboard focus', () => {
    window.history.replaceState(null, '', '/profiles/p1/history')
    const { rerender } = render(<ProfileSectionsNav profileId="p1" tabs={[...tabs]} current="history" />)

    const toggle = screen.getByRole('button', { name: 'More' })
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(screen.getByRole('link', { name: 'Timeline' }))

    rerender(<ProfileSectionsNav profileId="p1" tabs={[...tabs]} current="timeline" />)
    const currentToggle = screen.getByRole('button', { name: /More, current section Timeline/ })
    expect(currentToggle).toHaveAttribute('aria-expanded', 'false')
    expect(currentToggle).toHaveFocus()
    expect(screen.queryByRole('link', { name: 'Timeline' })).not.toBeInTheDocument()
  })
})

describe('Profile header', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('namesTheFamilyInTheBreadcrumb', async () => {
    const profile = {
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
    stubApi({
      'GET /auth/me': { status: 200, body: { id: 'a1', email: 'sam@example.test', displayName: 'Sam Synthetic' } },
      'GET /families?size=100': page([{ id: 'f1', name: 'Synthetic Family', role: 'MANAGER', photoUpdatedAt: null, version: 0 }]),
      'GET /profiles?size=100': page([profile]),
      'GET /profiles/p1': { status: 200, body: profile },
    })
    window.history.replaceState(null, '', '/profiles/p1')

    render(<App />)

    const crumbs = await screen.findByRole('navigation', { name: 'Breadcrumb' })
    expect(await within(crumbs).findByText('Synthetic Family')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Child Synthetic' })).toBeInTheDocument()
    expect(screen.getByText('Born 12 Apr 2016')).toBeInTheDocument()
  })
})
