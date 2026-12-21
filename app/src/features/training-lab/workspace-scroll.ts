/** Finish a lab without discarding its model, dataset or measured results. */
export function finishLab() {
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
  document.querySelector<HTMLHeadingElement>("#workspace-main h1")?.focus({ preventScroll: true });
}
