// Плавний скрол сайту (Lenis) і плавний перехід за якірними посиланнями меню.
// Для користувачів з увімкненим reduced motion усе працює звичайним скролом.

import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest('a[href]');
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
    const to = new URL(link.href, location.href);
    const path = (p) => p.replace(/\/$/, '');
    if (to.origin !== location.origin || path(to.pathname) !== path(location.pathname)) return;

    const target = to.hash && document.getElementById(decodeURIComponent(to.hash.slice(1)));
    if (to.hash && !target) return;
    e.preventDefault();
    history.pushState(null, '', to);
    // Логотип і перший блок ведуть на самий верх, разом із шапкою
    const top = !target || target.id === 'block-1' ? 0 : target.getBoundingClientRect().top + window.scrollY;
    lenis.scrollTo(top, { duration: 1.6, easing: ease });
  });
}
