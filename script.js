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

// Vehicle-tier pricing switcher (verified Google Business rates)
const VEHICLE_DATA = {
  hatchback: {
    label: 'Hatchback',
    polish: '₹3,500',
    subs: { basic: '₹1,800', standard: '₹3,400', premium: '₹4,800' },
  },
  sedan: {
    label: 'Sedan',
    polish: '₹4,000',
    subs: { basic: '₹2,200', standard: '₹4,100', premium: '₹5,800' },
  },
  'compact-suv': {
    label: 'Compact SUV',
    polish: '₹5,000',
    subs: { basic: '₹2,500', standard: '₹4,800', premium: '₹6,700' },
  },
  suv: {
    label: 'SUV',
    polish: '₹6,000',
    subs: { basic: '₹2,900', standard: '₹5,400', premium: '₹7,700' },
  },
  luxury: {
    label: 'Luxury Car',
    polish: 'Ask Quote',
    subs: { basic: 'Ask Quote', standard: 'Ask Quote', premium: 'Ask Quote' },
  },
};

const vehicleTabs = [...document.querySelectorAll('.vehicle-tab')];
const carServices = document.querySelector('#car-services');
const bikeServices = document.querySelector('#bike-services');
const subsBlock = document.querySelector('#subscriptions');
const subsVehicleLabel = document.querySelector('#subs-vehicle-label');
const waBase = 'https://api.whatsapp.com/send/?phone=919980434545&text=';

const selectVehicle = (key) => {
  vehicleTabs.forEach((tab) => {
    const active = tab.dataset.vehicle === key;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  const isBike = key === 'two-wheeler';
  if (carServices) carServices.hidden = isBike;
  if (bikeServices) bikeServices.hidden = !isBike;
  if (subsBlock) subsBlock.hidden = isBike;
  if (isBike) return;

  const info = VEHICLE_DATA[key];
  if (!info) return;

  document.querySelectorAll('[data-vehicle-label]').forEach((el) => { el.textContent = info.label; });
  if (subsVehicleLabel) subsVehicleLabel.textContent = info.label;

  const polishEl = document.querySelector('[data-price-key="polish"]');
  if (polishEl) polishEl.innerHTML = `${info.polish}<span class="price-note" data-vehicle-label>${info.label}</span>`;

  Object.entries(info.subs).forEach(([plan, price]) => {
    const el = document.querySelector(`[data-sub-price="${plan}"]`);
    if (el) el.textContent = price;
  });

  document.querySelectorAll('[data-wa-service]').forEach((link) => {
    const msg = `Hi Elite Car Spa, I'd like to book ${link.dataset.waService} for my ${info.label}`;
    link.href = `${waBase}${encodeURIComponent(msg)}`;
  });

  document.querySelectorAll('[data-wa-plan]').forEach((link) => {
    const msg = `Hi Elite Car Spa, I'm interested in the ${link.dataset.waPlan} subscription for my ${info.label}`;
    link.href = `${waBase}${encodeURIComponent(msg)}`;
  });

  document.querySelectorAll('[data-row-vehicle]').forEach((row) => {
    row.classList.toggle('is-selected', row.dataset.rowVehicle === key);
  });
};

if (vehicleTabs.length) {
  vehicleTabs.forEach((tab) => tab.addEventListener('click', () => selectVehicle(tab.dataset.vehicle)));
  selectVehicle('hatchback');
}

// Before & After interactive sliders (powered by native <input type="range">)
document.querySelectorAll('.compare').forEach((widget) => {
  const range = widget.querySelector('.compare-range');
  if (!range) return;
  const sync = () => widget.style.setProperty('--pos', `${range.value}%`);
  range.addEventListener('input', sync);
  sync();
});

// Before & After pagination (one item visible at a time)
const compareTabs = [...document.querySelectorAll('.compare-tab')];
const comparePanels = [...document.querySelectorAll('#compare-carousel > .compare-block')];
const compareCounter = document.querySelector('#compare-counter');

if (compareTabs.length && comparePanels.length) {
  let activeCompare = 0;

  const showCompare = (index) => {
    activeCompare = (index + comparePanels.length) % comparePanels.length;
    comparePanels.forEach((panel, i) => {
      const active = i === activeCompare;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
      if (active) panel.classList.add('is-visible');
    });
    compareTabs.forEach((tab, i) => {
      const active = i === activeCompare;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    if (compareCounter) compareCounter.textContent = `${activeCompare + 1} / ${comparePanels.length}`;
  };

  compareTabs.forEach((tab, i) => tab.addEventListener('click', () => showCompare(i)));
  document.querySelectorAll('[data-compare-step]').forEach((btn) => {
    btn.addEventListener('click', () => showCompare(activeCompare + Number(btn.dataset.compareStep)));
  });
}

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

// Current year in footer
const yearEl = document.querySelector('#year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
