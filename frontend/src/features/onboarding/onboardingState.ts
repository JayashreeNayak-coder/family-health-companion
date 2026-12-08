/**
 * Whether this browser has shown the introduction slides (Step 4, D-040). Kept in this browser
 * only: remembering it on the server would need a schema change. Creating an account here clears
 * it, so each new account sees the slides once; a returning account with a family never does.
 */
const KEY = 'fhc-onboarding-seen'

export function onboardingSeen(): boolean {
  try {
    return window.localStorage.getItem(KEY) === '1'
  } catch {
    // Storage blocked: don't show the slides on every visit.
    return true
  }
}

export function markOnboardingSeen() {
  try {
    window.localStorage.setItem(KEY, '1')
  } catch {
    // Not remembered; the slides may show once more.
  }
}

/** Called after a new account is created in this browser. */
export function resetOnboarding() {
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    // Nothing to reset.
  }
}
