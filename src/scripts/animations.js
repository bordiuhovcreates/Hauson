// Анімації появи на GSAP. Вмикаються атрибутами в розмітці, без нового коду:
//
//   data-anim="fade-up"   — елемент з'являється знизу при скролі
//   data-anim="fade"      — плавна поява без зсуву
//   data-anim="stagger"   — дочірні елементи з'являються по черзі (картки в сітці)
//   data-count="350"      — лічильник цифр від 0 до числа (data-suffix="+" — знак після)
//   data-parallax="deep"  — глибокий паралакс: фото закріплене на екрані (position: fixed),
//                           рамка їде поверх нього, фото повільно наближається
//   data-parallax="soft"  — легкий паралакс маленького фото всередині рамки з overflow: hidden
//   data-reveal="curtain" — рамка з фото один раз розкривається шторкою згори вниз
//   data-delay="0.15"     — затримка для fade-up і шторки, у секундах
//   data-drum             — число прокручується барабаном, як лічильник
//
// Для користувачів з увімкненим reduced motion анімації вимкнені.

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initAnimations() {
  if (reduce) return;

  const start = 'top 85%';

  gsap.utils.toArray('[data-anim="fade-up"]').forEach((el) => {
    gsap.from(el, {
      y: 30, opacity: 0, duration: 0.6, ease: 'power2.out', delay: Number(el.dataset.delay) || 0,
      scrollTrigger: { trigger: el, start, once: true },
    });
  });

  gsap.utils.toArray('[data-anim="fade"]').forEach((el) => {
    gsap.from(el, {
      opacity: 0, duration: 0.8, ease: 'power1.out',
      scrollTrigger: { trigger: el, start, once: true },
    });
  });

  gsap.utils.toArray('[data-anim="stagger"]').forEach((el) => {
    gsap.from(el.children, {
      y: 30, opacity: 0, duration: 0.6, ease: 'power2.out', stagger: 0.1,
      scrollTrigger: { trigger: el, start, once: true },
    });
  });

  const mobile = window.matchMedia('(max-width: 768px)').matches;
  gsap.utils.toArray('[data-parallax="deep"]').forEach((img) => {
    if (mobile && img.dataset.parallaxMobile === 'css') return; // на телефоні рухає браузер, див. Block1
    const photo = img.parentElement;
    const frame = photo.parentElement;
    const zoom = 1.12;
    const originY = 0.6;
    // Перший екран рухається від початку сторінки, інші блоки — поки вони на екрані
    const first = frame.getBoundingClientRect().top + window.scrollY < window.innerHeight;
    // Легкий рух угору рівно настільки, щоб над фото не з'явилась порожнеча
    const shift = () => {
      const frameTop = frame.getBoundingClientRect().top + window.scrollY;
      const total = frameTop + frame.offsetHeight;
      const grown = photo.offsetHeight * originY * (zoom - 1) * (frameTop / total);
      const gap = photo.getBoundingClientRect().top + 8 - grown;
      return -Math.max(0, gap) * (total / frameTop);
    };
    gsap.fromTo(img, { y: 0, scale: 1 }, {
      y: first ? shift : 0, scale: zoom, transformOrigin: `50% ${originY * 100}%`, ease: 'none',
      scrollTrigger: { trigger: frame, start: first ? 0 : 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
  });

  gsap.utils.toArray('[data-parallax="soft"]').forEach((img) => {
    const frame = img.parentElement;
    const move = () => -img.offsetTop;
    gsap.fromTo(img, { y: () => -move() }, {
      y: move, ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: 0.8, invalidateOnRefresh: true },
    });
  });

  gsap.utils.toArray('[data-reveal="curtain"]').forEach((frame) => {
    const tl = gsap.timeline({
      delay: Number(frame.dataset.delay) || 0,
      scrollTrigger: { trigger: frame, start: 'top 80%', once: true },
    });
    tl.fromTo(frame,
      { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)' },
      { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.3, ease: 'power2.out' }, 0);
    const img = frame.querySelector('img');
    if (!img) return;
    // Закриту шторкою картинку браузер може не завантажити вчасно, тому вантажимо за екран до появи
    ScrollTrigger.create({ trigger: frame, start: 'top 200%', once: true, onEnter: () => { img.loading = 'eager'; } });
    tl.fromTo(img, { scale: 1.15 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0);
  });

  const initDrum = (el) => {
    const text = el.textContent.trim();
    const size = parseFloat(getComputedStyle(el).fontSize);
    el.textContent = '';
    const label = document.createElement('span');
    label.className = 'visually-hidden';
    label.textContent = text;
    el.append(label);

    [...text].forEach((char, i) => {
      const cell = document.createElement('span');
      cell.setAttribute('aria-hidden', 'true');
      cell.textContent = char;
      cell.style.display = 'inline-block';
      el.append(cell);
      if (!/\d/.test(char)) return;

      // Ширина як у готової цифри, щоб число не роз'їжджалось
      cell.style.width = `${cell.getBoundingClientRect().width / size}em`;
      cell.className = 'drum';
      const strip = document.createElement('span');
      strip.className = 'drum__strip';
      const steps = 10 * (2 + i) + Number(char);
      for (let n = 0; n <= steps; n += 1) {
        const digit = document.createElement('span');
        digit.textContent = String(n % 10);
        strip.append(digit);
      }
      cell.replaceChildren(strip);
      gsap.fromTo(strip, { yPercent: 0 }, {
        yPercent: -100 * steps / (steps + 1), duration: 2.2 + i * 0.6, ease: 'power4.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });
  };
  // Чекаємо шрифт, щоб ширина цифр була правильною
  document.fonts.ready.then(() => gsap.utils.toArray('[data-drum]').forEach(initDrum));

  gsap.utils.toArray('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || '';
    const counter = { value: 0 };
    el.textContent = `0${suffix}`;
    gsap.to(counter, {
      value: target, duration: 1.6, ease: 'power2.out',
      scrollTrigger: { trigger: el, start, once: true },
      onUpdate: () => { el.textContent = `${Math.round(counter.value)}${suffix}`; },
    });
  });
}

initAnimations();
