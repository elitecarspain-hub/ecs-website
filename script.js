document.documentElement.classList.add('js');

// Launch intro splash: 12 fast coin spins -> slow-mo spin -> reveal name & 1 slow spin -> fly to nav
const introSplash = document.querySelector('#intro-splash');
const introLockup = document.querySelector('#intro-lockup');
const introLogo = document.querySelector('#intro-logo');
const navBrand = document.querySelector('.site-header .brand');

if (introSplash && introLockup && introLogo && navBrand) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    introSplash.remove();
  } else {
    document.body.style.overflow = 'hidden';

    const finishSplash = () => {
      document.body.style.overflow = '';
      introSplash.remove();
    };

    // Safety fallback so content is never stuck behind the splash
    const fallbackTimer = setTimeout(finishSplash, 4500);

    // Phase 1 (0-1s): 5 coin spins
    introLogo.classList.add('is-spinning-fast');

    setTimeout(() => {
      // Phase 2 (1-2s): reveal name & spin logo + name 1 slow round together
      introLogo.classList.remove('is-spinning-fast');
      introLockup.classList.add('has-name', 'is-spinning-lockup');
    }, 1000);

    setTimeout(() => {
      // Phase 3 (2-2.95s): fly lockup smoothly to exact header brand position
      const from = introLockup.getBoundingClientRect();
      const to = navBrand.getBoundingClientRect();
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      const scale = Math.max(0.28, to.height / from.height);

      // Commit starting transform frame before applying target so CSS transitions cleanly
      introLockup.classList.remove('is-spinning-lockup');
      introLockup.style.transform = 'translate3d(0, 0, 0) scale(1)';
      introLockup.classList.add('is-flying');
      void introLockup.offsetWidth;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          introLockup.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
        });
      });
    }, 2000);

    // Reveal the website after 80% of the 0.95s flyby (2000ms + 760ms)
    setTimeout(() => {
      introSplash.classList.add('is-revealing');
    }, 2760);

    setTimeout(() => {
      clearTimeout(fallbackTimer);
      finishSplash();
    }, 3210);
  }
}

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

  document.querySelectorAll('.nav-cta-mobile').forEach((link) => {
    link.addEventListener('click', closeNav);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNav();
  });
}

// Vehicle-tier switcher (prices hidden)
const VEHICLE_DATA = {
  hatchback: { label: 'Hatchback' },
  sedan: { label: 'Sedan' },
  'compact-suv': { label: 'Compact SUV' },
  suv: { label: 'SUV' },
  luxury: { label: 'Luxury Car' },
};

const BIKE_DATA = {
  'two-wheeler': {
    label: '2-Wheeler',
    features: ['Foam Wash', 'Add-on: Diesel Spray'],
  },
  'premium-bikes': {
    label: 'Premium Bikes',
    features: ['Foam Wash', 'Add-on: Chain Lube Spray'],
  },
};

const vehicleTabs = [...document.querySelectorAll('.vehicle-tab')];
const carServices = document.querySelector('#car-services');
const bikeServices = document.querySelector('#bike-services');
const bikeFeatures = document.querySelector('#bike-features');
const bikeWaLink = document.querySelector('#bike-wa-link');
const waBase = 'https://api.whatsapp.com/send/?phone=919980434545&text=';

const selectVehicle = (key) => {
  vehicleTabs.forEach((tab) => {
    const active = tab.dataset.vehicle === key;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  const bikeInfo = BIKE_DATA[key];
  const isBike = Boolean(bikeInfo);
  if (carServices) carServices.hidden = isBike;
  if (bikeServices) bikeServices.hidden = !isBike;

  if (isBike) {
    document.querySelectorAll('[data-bike-label]').forEach((el) => { el.textContent = bikeInfo.label; });
    if (bikeFeatures) {
      const items = bikeInfo.features.map((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        return li;
      });
      bikeFeatures.replaceChildren(...items);
    }
    if (bikeWaLink) {
      const msg = `Hi Elite Car Spa, I'd like to book Foam Washing Service for my ${bikeInfo.label}`;
      bikeWaLink.href = `${waBase}${encodeURIComponent(msg)}`;
    }
    return;
  }

  const info = VEHICLE_DATA[key];
  if (!info) return;

  document.querySelectorAll('[data-vehicle-label]').forEach((el) => { el.textContent = info.label; });

  document.querySelectorAll('[data-wa-service]').forEach((link) => {
    const msg = `Hi Elite Car Spa, I'd like to book ${link.dataset.waService} for my ${info.label}`;
    link.href = `${waBase}${encodeURIComponent(msg)}`;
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
  };

  compareTabs.forEach((tab, i) => tab.addEventListener('click', () => showCompare(i)));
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

// Gallery carousel (full-width paginated slides, auto-rotates every 5 seconds)
const galleryCarousel = document.querySelector('#gallery-carousel');
const gallerySlides = [...document.querySelectorAll('#gallery-carousel .gallery-slide')];
const galleryDots = [...document.querySelectorAll('#gallery-carousel .gallery-dot')];

if (galleryCarousel && gallerySlides.length && galleryDots.length) {
  let activeGallery = 0;
  let galleryTimer = null;

  const showGallery = (index) => {
    activeGallery = (index + gallerySlides.length) % gallerySlides.length;
    gallerySlides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === activeGallery);
    });
    galleryDots.forEach((dot, i) => {
      const active = i === activeGallery;
      dot.classList.toggle('is-active', active);
      if (active) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });
  };

  const stopGalleryAuto = () => {
    if (galleryTimer) {
      clearInterval(galleryTimer);
      galleryTimer = null;
    }
  };

  const startGalleryAuto = () => {
    if (prefersReduced) return;
    stopGalleryAuto();
    galleryTimer = setInterval(() => showGallery(activeGallery + 1), 5000);
  };

  galleryDots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      showGallery(i);
      startGalleryAuto();
    });
  });

  galleryCarousel.addEventListener('mouseenter', stopGalleryAuto);
  galleryCarousel.addEventListener('mouseleave', startGalleryAuto);
  galleryCarousel.addEventListener('focusin', stopGalleryAuto);
  galleryCarousel.addEventListener('focusout', startGalleryAuto);

  startGalleryAuto();
}

// Load synced Google Business Profile reviews (updated monthly via GitHub Actions)
const reviewsGrid = document.querySelector('#reviews-grid');
const reviewsSummary = document.querySelector('#reviews-summary');

if (reviewsGrid) {
  fetch('reviews.json', { cache: 'no-cache' })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data || !Array.isArray(data.reviews) || !data.reviews.length) return;

      const fragment = document.createDocumentFragment();
      data.reviews.slice(0, 5).forEach((review) => {
        if (!review || !review.comment) return;
        const rating = Math.max(1, Math.min(5, Number(review.rating) || 5));

        const card = document.createElement('blockquote');
        card.className = 'card review-card reveal is-visible';

        const stars = document.createElement('p');
        stars.className = 'review-stars';
        stars.setAttribute('aria-label', `${rating} out of 5 stars`);
        stars.textContent = '★'.repeat(rating) + '☆'.repeat(5 - rating);

        const body = document.createElement('p');
        body.textContent = `“${review.comment}”`;

        const footer = document.createElement('footer');
        footer.append('– ');
        const author = document.createElement('strong');
        author.textContent = review.author || 'Google User';
        footer.append(author, ', Google Review');

        card.append(stars, body, footer);
        fragment.append(card);
      });

      if (fragment.childNodes.length) {
        reviewsGrid.replaceChildren(fragment);
      }

      if (reviewsSummary && typeof data.averageRating === 'number') {
        const strong = document.createElement('strong');
        strong.className = 'rating-score';
        strong.textContent = data.averageRating.toFixed(1);
        reviewsSummary.replaceChildren('Rated ', strong, ' / 5');
      }
    })
    .catch(() => {
      // Keep the static fallback quotes in index.html if reviews.json is unavailable.
    });
}
