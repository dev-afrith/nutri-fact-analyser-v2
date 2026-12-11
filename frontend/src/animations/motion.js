import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../utils/a11y.js';

gsap.registerPlugin(ScrollTrigger);

const activeCleanups = new Set();

export function killMotion() {
  ScrollTrigger.getAll().forEach((st) => st.kill());
  activeCleanups.forEach((fn) => fn());
  activeCleanups.clear();
}

export function animateStaggerCards(selector, container = document) {
  const targets = container.querySelectorAll(selector);
  if (!targets.length || prefersReducedMotion()) return null;

  return gsap.fromTo(
    targets,
    { opacity: 0.92, y: 12 },
    {
      opacity: 1,
      y: 0,
      duration: 0.22,
      stagger: 0.025,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    }
  );
}

export function initScrollReveal(selector = '.reveal-card', container = document) {
  const targets = container.querySelectorAll(selector);
  if (!targets.length || prefersReducedMotion()) return;

  targets.forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0.92, y: 14 },
      {
        opacity: 1,
        y: 0,
        duration: 0.3,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });
}

export function initCardTilt(selector = '.tilt-card', container = document) {
  if (prefersReducedMotion()) return;
  if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;

  container.querySelectorAll(selector).forEach((card) => {
    const onMove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-2px)`;
    };
    const onLeave = () => {
      card.style.transform = '';
    };
    card.addEventListener('pointermove', onMove, { passive: true });
    card.addEventListener('pointerleave', onLeave);
    activeCleanups.add(() => {
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
    });
  });
}

export function initMagneticButtons(selector = '.magnetic-btn', container = document) {
  if (prefersReducedMotion()) return;
  if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;

  container.querySelectorAll(selector).forEach((btn) => {
    const onMove = (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    };
    const onLeave = () => {
      btn.style.transform = '';
    };
    btn.addEventListener('pointermove', onMove, { passive: true });
    btn.addEventListener('pointerleave', onLeave);
    activeCleanups.add(() => {
      btn.removeEventListener('pointermove', onMove);
      btn.removeEventListener('pointerleave', onLeave);
    });
  });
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
