const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function smoothScrollToElement(element: HTMLElement, durationMs = 700): void {
  const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  const start = window.scrollY;
  const target = Math.max(0, element.getBoundingClientRect().top + start - margin);
  const distance = target - start;

  if (Math.abs(distance) < 2) {
    window.scrollTo({ top: target, behavior: 'instant' });
    return;
  }

  const startedAt = performance.now();
  const step = (now: number) => {
    const progress = Math.min((now - startedAt) / durationMs, 1);
    window.scrollTo({ top: start + distance * easeInOutCubic(progress), behavior: 'instant' });
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
