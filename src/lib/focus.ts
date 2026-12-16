/** Focuses the panel itself. Radix would pick the first control, which can be far down or change something. */
export function focusPanel(event: Event) {
  event.preventDefault();
  (event.currentTarget as HTMLElement | null)?.focus();
}
