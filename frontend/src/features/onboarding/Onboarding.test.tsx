import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, problem, stubApi } from '../../test/stubApi'
import { OnboardingGate } from './Onboarding'

const family = { id: 'f1', name: 'Synthetic Family', role: 'MANAGER', photoUpdatedAt: null, version: 0 }

function renderGate() {
  render(
    <OnboardingGate>
      <p>The app</p>
    </OnboardingGate>,
  )
}

describe('OnboardingGate', () => {
  beforeEach(() => {
    // These tests start as a browser that hasn't shown the slides yet.
    window.localStorage.removeItem('fhc-onboarding-seen')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('walksANewAccountThroughThreeSlidesThenOpensTheApp', async () => {
    stubApi({})
    renderGate()

    expect(await screen.findByRole('heading', { name: "One place for your family's health" })).toBeInTheDocument()
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Previous' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('heading', { name: 'Every family member, organised' })).toHaveFocus()

    fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('heading', { name: 'Understand and organise health information' })).toBeInTheDocument()
    expect(screen.getByText(/isn't medical advice/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Skip' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Get started' }))
    expect(screen.getByText('The app')).toBeInTheDocument()
    expect(window.localStorage.getItem('fhc-onboarding-seen')).toBe('1')
  })

  it('canBeSkipped', async () => {
    stubApi({})
    renderGate()

    fireEvent.click(await screen.findByRole('button', { name: 'Skip' }))

    expect(screen.getByText('The app')).toBeInTheDocument()
    expect(window.localStorage.getItem('fhc-onboarding-seen')).toBe('1')
  })

  it('skipsTheSlidesForAnAccountThatAlreadyHasAFamily', async () => {
    stubApi({ 'GET /families?size=100': page([family]) })
    renderGate()

    expect(await screen.findByText('The app')).toBeInTheDocument()
    expect(screen.queryByText('Step 1 of 3')).not.toBeInTheDocument()
    expect(window.localStorage.getItem('fhc-onboarding-seen')).toBe('1')
  })

  it('skipsTheSlidesForAnAccountWithASharedProfile', async () => {
    stubApi({ 'GET /profiles?size=100': page([{ id: 'p1', familyId: 'f9', fullName: 'Shared Synthetic' }]) })
    renderGate()

    expect(await screen.findByText('The app')).toBeInTheDocument()
  })

  it('neverBlocksTheAppWhenTheCheckFails', async () => {
    stubApi({ 'GET /families?size=100': problem(500, 'INTERNAL_ERROR', 'Something went wrong') })
    renderGate()

    expect(await screen.findByText('The app')).toBeInTheDocument()
  })

  it('asksNothingWhenThisBrowserHasSeenTheSlides', () => {
    window.localStorage.setItem('fhc-onboarding-seen', '1')
    const stub = stubApi({})
    renderGate()

    expect(screen.getByText('The app')).toBeInTheDocument()
    expect(stub).not.toHaveBeenCalled()
  })
})
