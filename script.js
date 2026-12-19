document.documentElement.classList.add('js');

// Switch translucent hero header to frosted light surface after scrolling
const siteHeader = document.querySelector('.site-header');
if (siteHeader) {
  const syncHeader = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();
}

// Mobile menu toggle
const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('#site-nav');

if (navToggle && siteNav) {
  const closeNav = () => {
    siteNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  navToggle.addEventListener('click', () => {
    const open = siteNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNav);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNav();
  });
}

// Before & After interactive sliders (powered by native <input type="range">)
document.querySelectorAll('.compare').forEach((widget) => {
  const range = widget.querySelector('.compare-range');
  if (!range) return;
  const sync = () => widget.style.setProperty('--pos', `${range.value}%`);
  range.addEventListener('input', sync);
  sync();
});

// Pre-select service when clicking a service card button
const serviceSelect = document.querySelector('#service');
document.querySelectorAll('[data-select-service]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (serviceSelect) serviceSelect.value = btn.dataset.selectService;
  });
});

// Scroll-triggered fade-and-rise reveals (respects prefers-reduced-motion)
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const reveals = document.querySelectorAll('.reveal');

if (prefersReduced || !('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const siblings = [...entry.target.parentElement.querySelectorAll(':scope > .reveal')];
        const idx = siblings.indexOf(entry.target);
        if (idx > 0) entry.target.style.setProperty('--delay', `${Math.min(idx, 4) * 60}ms`);
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );
  reveals.forEach((el) => observer.observe(el));
}

// Demo contact form (clearly explains no data is sent)
const form = document.querySelector('#booking-form');
const status = document.querySelector('#form-status');

if (form && status) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = form.name.value.trim();
    const contact = form.contact.value.trim();
    if (!name || !contact) {
      status.textContent = 'Please enter your name and a phone number or email address.';
      return;
    }
    const chosen = form.service.value;
    status.textContent = `Preview ready for ${name} (${chosen}). No message was sent because this static site has no backend connected.`;
  });
}

// Current year in footer
const yearEl = document.querySelector('#year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
