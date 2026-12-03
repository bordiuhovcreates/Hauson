// Бургер-меню і попап з формою.
// Плавний скрол до блоків уже працює через CSS (scroll-behavior у global.css).

// Бургер-меню: кнопка [data-burger], меню [data-nav]
const burger = document.querySelector('[data-burger]');
const nav = document.querySelector('[data-nav]');

if (burger && nav) {
  const setOpen = (open) => {
    document.body.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', () => {
    setOpen(!document.body.classList.contains('nav-open'));
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
}

// Попап: будь-яка кнопка з data-popup-open відкриває форму.
// Значення атрибута потрапляє в заявку як назва форми, наприклад
// <button data-popup-open="Розрахувати вартість">
const popup = document.querySelector('[data-popup]');

if (popup) {
  const serviceInput = popup.querySelector('input[name="service"]');
  let closing; // таймер закриття

  const open = (service) => {
    clearTimeout(closing);
    popup.classList.remove('closing');
    if (serviceInput) serviceInput.value = service || 'Попап';
    if (!popup.open) popup.showModal();
  };
  // Спершу анімація зникнення, потім закриття
  const close = () => {
    if (!popup.open || popup.classList.contains('closing')) return;
    popup.classList.add('closing');
    closing = setTimeout(() => popup.close(), 300);
  };

  document.querySelectorAll('[data-popup-open]').forEach((btn) => {
    btn.addEventListener('click', () => open(btn.dataset.popupOpen));
  });
  popup.querySelectorAll('[data-popup-close]').forEach((btn) => btn.addEventListener('click', close));

  popup.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  popup.addEventListener('close', () => { clearTimeout(closing); popup.classList.remove('closing'); });

  // Клік по затемненню закриває попап (виділення тексту, що вийшло за вікно, — ні)
  let downOutside = false;
  popup.addEventListener('pointerdown', (e) => { downOutside = e.target === popup; });
  popup.addEventListener('click', (e) => { if (downOutside && e.target === popup) close(); });

  // Поки попап відкритий, сторінка під ним не скролиться
  ['wheel', 'touchmove'].forEach((type) => popup.addEventListener(type, (e) => e.preventDefault(), { passive: false }));
  popup.addEventListener('keydown', (e) => {
    const keys = ['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '];
    if (keys.includes(e.key) && !e.target.closest('input, button')) e.preventDefault();
  });
}
