/**
 * The elements Tab can reach inside a container, in order, for focus traps in dialogs and the
 * phone menu. Of a radio group, only the checked radio is a Tab stop, as browsers do (UI-11): the
 * theme switch's other options must not count as the last stop, or focus slips out of the trap.
 */
export function tabStops(container: HTMLElement): HTMLElement[] {
  const candidates = container.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
  )
  return Array.from(candidates).filter(
    (element) => !(element instanceof HTMLInputElement && element.type === 'radio' && !element.checked),
  )
}
