/* global window, document */
// Applies the saved theme before the app loads, so a dark page never flashes white (D-039).
// A file, not an inline script, because the site's Content-Security-Policy allows only 'self'.
// Same storage key and rules as src/theme.ts.
;(function () {
  var stored = null
  try {
    stored = window.localStorage.getItem('fhc-theme')
  } catch {
    // Storage blocked: follow the system setting.
  }
  var prefersDark = Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
  var theme = stored === 'light' || stored === 'dark' ? stored : prefersDark ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', theme)
})()
