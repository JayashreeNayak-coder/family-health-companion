import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { problem, stubApi } from './test/stubApi'

const account = { id: 'a1', email: 'sam@example.test', displayName: 'Sam Synthetic' }

const signedOut = problem(401, 'UNAUTHENTICATED', 'Sign in to continue')

function requestBody(stub: ReturnType<typeof stubApi>, path: string) {
  const call = stub.mock.calls.find(([url]) => url === `/api/v1${path}`)
  return { body: JSON.parse(call![1]!.body as string), headers: call![1]!.headers }
}

function type(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

function submit(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('showsLoadingBeforeTheSessionIsKnown', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))

    render(<App />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading')
  })

  it('showsTheSignInFormWhenSignedOut', async () => {
    stubApi({ 'GET /auth/me': signedOut })

    window.history.replaceState(null, '', '/sign-in')

    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByText(/use synthetic data only/i)).toBeInTheDocument()
  })

  it('introducesTheProductAtTheRootWhenSignedOut', async () => {
    stubApi({ 'GET /auth/me': signedOut })

    render(<App />)

    expect(
      await screen.findByRole('heading', { level: 1, name: /Family health, in one place/ }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Sign in' })[0]).toHaveAttribute('href', '/sign-in')
    expect(screen.getAllByRole('link', { name: /Create an account/ })[0]).toHaveAttribute('href', '/register')
    expect(screen.getByText(/use synthetic data only/i)).toBeInTheDocument()
  })

  it('stillShowsSignInAtADeepLinkWhenSignedOut', async () => {
    stubApi({ 'GET /auth/me': signedOut })
    window.history.replaceState(null, '', '/profiles/p1/labs')

    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/profiles/p1/labs')
  })

  it('showsTheAccountWhenAlreadySignedIn', async () => {
    stubApi({ 'GET /auth/me': { status: 200, body: account } })

    render(<App />)

    expect(await screen.findByText('Good to see you, Sam Synthetic.')).toBeInTheDocument()
    // The email is in the account area, not on Home (D-041).
    expect(screen.getAllByText('sam@example.test').length).toBeGreaterThan(0)
  })

  it('showsAnErrorAndRecoversWhenTheServiceIsUnavailable', async () => {
    stubApi({ 'GET /auth/me': [new TypeError('Failed to fetch'), signedOut] })

    window.history.replaceState(null, '', '/sign-in')

    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('service is unavailable')

    submit('Try again')

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('signsInWithTheCsrfTokenAndShowsTheAccount', async () => {
    const stub = stubApi({
      'GET /auth/me': signedOut,
      'POST /auth/login': { status: 200, body: account },
    })
    window.history.replaceState(null, '', '/sign-in')
    render(<App />)
    await screen.findByRole('heading', { name: 'Sign in' })

    type('Email', 'sam@example.test')
    type('Password', 'synthetic-password-1')
    submit('Sign in')

    expect(await screen.findByText('Good to see you, Sam Synthetic.')).toBeInTheDocument()
    const { body, headers } = requestBody(stub, '/auth/login')
    expect(body).toEqual({ email: 'sam@example.test', password: 'synthetic-password-1' })
    expect(headers).toMatchObject({ 'X-CSRF-TOKEN': 'csrf-1' })
  })

  it('showsTheGenericMessageAndClearsThePasswordWhenLoginFails', async () => {
    stubApi({
      'GET /auth/me': signedOut,
      'POST /auth/login': problem(401, 'INVALID_CREDENTIALS', 'Incorrect email or password'),
    })
    window.history.replaceState(null, '', '/sign-in')
    render(<App />)
    await screen.findByRole('heading', { name: 'Sign in' })

    type('Email', 'sam@example.test')
    type('Password', 'wrong-password-value')
    submit('Sign in')

    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password')
    expect(screen.getByLabelText('Password')).toHaveValue('')
  })

  it('showsTheRateLimitMessage', async () => {
    stubApi({
      'GET /auth/me': signedOut,
      'POST /auth/login': problem(429, 'RATE_LIMITED', 'Too many attempts. Try again later.'),
    })
    window.history.replaceState(null, '', '/sign-in')
    render(<App />)
    await screen.findByRole('heading', { name: 'Sign in' })

    type('Email', 'sam@example.test')
    type('Password', 'synthetic-password-1')
    submit('Sign in')

    expect(await screen.findByRole('alert')).toHaveTextContent('Too many attempts')
  })

  it('registersThenSignsIn', async () => {
    const stub = stubApi({
      'GET /auth/me': signedOut,
      'POST /auth/register': { status: 201, body: account },
      'POST /auth/login': { status: 200, body: account },
    })
    window.history.replaceState(null, '', '/sign-in')
    render(<App />)
    await screen.findByRole('heading', { name: 'Sign in' })

    fireEvent.click(screen.getByRole('link', { name: 'Create an account' }))
    type('Your name', 'Sam Synthetic')
    type('Email', 'sam@example.test')
    type('Password', 'synthetic-password-1')
    submit('Create account')

    // A new account has no family yet, so the introduction comes first (D-040).
    expect(await screen.findByRole('heading', { name: "One place for your family's health" })).toBeInTheDocument()
    submit('Skip')

    expect(await screen.findByText('Good to see you, Sam Synthetic.')).toBeInTheDocument()
    expect(window.localStorage.getItem('fhc-onboarding-seen')).toBe('1')
    expect(requestBody(stub, '/auth/register').body).toEqual({
      email: 'sam@example.test',
      password: 'synthetic-password-1',
      displayName: 'Sam Synthetic',
    })
  })

  it('showsValidationErrorsBesideTheirFields', async () => {
    stubApi({
      'GET /auth/me': signedOut,
      'POST /auth/register': problem(400, 'VALIDATION_FAILED', 'Validation failed', [
        { field: 'password', message: 'must be 12 to 72 characters' },
      ]),
    })
    window.history.replaceState(null, '', '/sign-in')
    render(<App />)
    await screen.findByRole('heading', { name: 'Sign in' })

    fireEvent.click(screen.getByRole('link', { name: 'Create an account' }))
    type('Your name', 'Sam Synthetic')
    type('Email', 'sam@example.test')
    type('Password', 'short')
    submit('Create account')

    expect(await screen.findByText('must be 12 to 72 characters')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('showsAnErrorWhenTheEmailIsAlreadyRegistered', async () => {
    stubApi({
      'GET /auth/me': signedOut,
      'POST /auth/register': problem(409, 'EMAIL_ALREADY_REGISTERED', 'This email is already registered'),
    })
    window.history.replaceState(null, '', '/sign-in')
    render(<App />)
    await screen.findByRole('heading', { name: 'Sign in' })

    fireEvent.click(screen.getByRole('link', { name: 'Create an account' }))
    type('Your name', 'Sam Synthetic')
    type('Email', 'sam@example.test')
    type('Password', 'synthetic-password-1')
    submit('Create account')

    expect(await screen.findByRole('alert')).toHaveTextContent('already registered')
  })

  it('signsOutAndReturnsToTheSignInForm', async () => {
    const stub = stubApi({
      'GET /auth/me': { status: 200, body: account },
      'POST /auth/logout': { status: 204 },
    })
    render(<App />)
    await screen.findByText('Good to see you, Sam Synthetic.')

    submit('Sign out')

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    await waitFor(() => expect(requestBody(stub, '/auth/logout').headers).toBeDefined())
  })

  it('staysSignedInAndShowsAnErrorWhenSignOutFails', async () => {
    stubApi({
      'GET /auth/me': { status: 200, body: account },
      'POST /auth/logout': problem(500, 'INTERNAL_ERROR', 'Something went wrong'),
    })
    render(<App />)
    await screen.findByText('Good to see you, Sam Synthetic.')

    submit('Sign out')

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be signed out')
    expect(screen.getByText('Good to see you, Sam Synthetic.')).toBeInTheDocument()
  })
})
