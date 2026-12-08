import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'

beforeEach(() => {
  if (typeof window === 'undefined') return
  // Tests start as a browser that has shown the introduction slides (D-040), so signed-in pages
  // render straight away. Onboarding tests remove this flag.
  window.localStorage.setItem('fhc-onboarding-seen', '1')
})

afterEach(() => {
  // Tests marked for the node environment (the edge proxy) have no page to clean up.
  if (typeof window === 'undefined') return
  cleanup()
  // The theme choice lives in localStorage and on <html>, which jsdom keeps between tests.
  window.localStorage.clear()
  delete document.documentElement.dataset.theme
  // Page addresses live in jsdom's history, which otherwise carries over between tests.
  window.history.replaceState(null, '', '/')
})
