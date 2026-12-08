import { describe, expect, it } from 'vitest'
import { tabStops } from './focusable'

describe('tabStops', () => {
  it('lists what Tab reaches, counting only the checked radio of a group', () => {
    const container = document.createElement('div')
    container.innerHTML = `
      <a href="/">Home</a>
      <button disabled>Off</button>
      <fieldset>
        <input type="radio" name="theme" value="light" />
        <input type="radio" name="theme" value="dark" checked />
        <input type="radio" name="theme" value="system" />
      </fieldset>
      <button>Sign out</button>
    `
    const names = tabStops(container).map((element) => element.textContent || (element as HTMLInputElement).value)
    expect(names).toEqual(['Home', 'dark', 'Sign out'])
  })
})
