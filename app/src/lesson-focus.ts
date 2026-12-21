/** Move the reading position and keyboard focus together during a lesson. */
export function focusLessonArea(element: HTMLElement | null) {
  if (!element) return;
  element.focus({ preventScroll: true });
  const reducedMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  element.scrollIntoView?.({
    behavior: reducedMotion ? "instant" : "smooth",
    block: "start",
  });
}
