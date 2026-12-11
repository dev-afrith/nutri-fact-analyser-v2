import gsap from 'gsap';
import { prefersReducedMotion } from '../utils/a11y.js';

export function animateStaggerCards(selector, container = document) {
  const targets = container.querySelectorAll(selector);
  if (!targets.length || prefersReducedMotion()) return null;

  return gsap.fromTo(
    targets,
    { opacity: 0, y: 16 },
    {
      opacity: 1,
      y: 0,
      duration: 0.28,
      stagger: 0.05,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    }
  );
}

export function animateCounter(el, targetValue, decimals = 0, suffix = '') {
  if (!el) return;
  if (prefersReducedMotion()) {
    el.textContent = `${Number(targetValue).toFixed(decimals)}${suffix}`;
    return;
  }
  const obj = { val: 0 };
  gsap.to(obj, {
    val: Number(targetValue) || 0,
    duration: 0.6,
    ease: 'power3.out',
    onUpdate: () => {
      el.textContent = `${obj.val.toFixed(decimals)}${suffix}`;
    },
  });
}
