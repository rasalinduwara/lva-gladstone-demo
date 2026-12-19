/* ==========================================================================
   Level Up Arena — Gladstone Interactive Controls
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Desktop Navigation Dropdowns (Activities & Locations) */
  const dropdownContainers = Array.from(document.querySelectorAll('.nav-dropdown'));

  function closeAllDropdowns(except) {
    dropdownContainers.forEach(function (container) {
      if (container === except) return;
      const btn = container.querySelector('[data-dropdown-toggle]');
      const menu = container.querySelector('[data-dropdown-menu]');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      if (menu) menu.classList.remove('is-open');
    });
  }

  function closeDropdown() {
    closeAllDropdowns(null);
  }

  dropdownContainers.forEach(function (container) {
    const btn = container.querySelector('[data-dropdown-toggle]');
    const menu = container.querySelector('[data-dropdown-menu]');
    if (!btn || !menu) return;

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      closeAllDropdowns(container);
      btn.setAttribute('aria-expanded', String(!isOpen));
      menu.classList.toggle('is-open', !isOpen);
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDropdown);
    });
  });

  document.addEventListener('click', function (e) {
    const clickedInside = dropdownContainers.some(function (container) {
      return container.contains(e.target);
    });
    if (!clickedInside) closeDropdown();
  });

  /* 2. Mobile Navigation Drawer */
  const mobileBtn = document.querySelector('[data-mobile-toggle]');
  const mobileDrawer = document.querySelector('[data-mobile-drawer]');

  function closeMobileDrawer() {
    if (!mobileBtn || !mobileDrawer) return;
    mobileBtn.setAttribute('aria-expanded', 'false');
    mobileBtn.textContent = 'Menu';
    mobileDrawer.classList.remove('is-open');
  }

  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', function () {
      const isOpen = mobileBtn.getAttribute('aria-expanded') === 'true';
      mobileBtn.setAttribute('aria-expanded', String(!isOpen));
      mobileBtn.textContent = isOpen ? 'Menu' : 'Close';
      mobileDrawer.classList.toggle('is-open', !isOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileDrawer);
    });
  }

  /* 3. Pricing Location Tabs */
  const tabButtons = document.querySelectorAll('[data-pricing-tab]');
  const tabPanels = document.querySelectorAll('[data-pricing-panel]');

  tabButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const target = btn.getAttribute('data-pricing-tab');

      tabButtons.forEach(function (b) {
        const active = b.getAttribute('data-pricing-tab') === target;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      tabPanels.forEach(function (panel) {
        const active = panel.getAttribute('data-pricing-panel') === target;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      });
    });
  });

  /* 4. Gallery Lightbox */
  const galleryItems = Array.from(document.querySelectorAll('[data-gallery-item]'));
  const lightbox = document.querySelector('[data-lightbox]');
  const lightboxImg = document.querySelector('[data-lightbox-img]');
  const lightboxCaption = document.querySelector('[data-lightbox-caption]');
  const lightboxPrev = document.querySelector('[data-lightbox-prev]');
  const lightboxNext = document.querySelector('[data-lightbox-next]');
  const lightboxClose = document.querySelector('[data-lightbox-close]');
  let currentIndex = 0;

  function renderLightbox(index) {
    if (!galleryItems.length || !lightboxImg || !lightboxCaption) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentIndex];
    const img = item.querySelector('img');
    lightboxImg.src = img.getAttribute('src');
    lightboxImg.alt = img.getAttribute('alt') || '';
    lightboxCaption.textContent = item.getAttribute('data-caption') || img.getAttribute('alt') || '';
  }

  function openLightbox(index) {
    if (!lightbox) return;
    renderLightbox(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  galleryItems.forEach(function (item, idx) {
    item.addEventListener('click', function () {
      openLightbox(idx);
    });
  });

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', function () {
      renderLightbox(currentIndex - 1);
    });
  }

  if (lightboxNext) {
    lightboxNext.addEventListener('click', function () {
      renderLightbox(currentIndex + 1);
    });
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeDropdown();
      closeMobileDrawer();
      closeLightbox();
    }
    if (lightbox && lightbox.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') renderLightbox(currentIndex - 1);
      if (e.key === 'ArrowRight') renderLightbox(currentIndex + 1);
    }
  });

  /* 5. Newsletter Form (connected live to Admin Subscribers API) */
  const isSameOrigin =
    window.location.hostname.indexOf('levelup-arena-web') !== -1 || window.location.hostname === 'localhost';
  const apiRoot = isSameOrigin ? '/api' : 'https://levelup-arena-api.vercel.app/api';
  const webRoot = isSameOrigin ? '' : 'https://levelup-arena-web.vercel.app';

  const newsletterForm = document.querySelector('[data-newsletter-form]');
  const newsletterStatus = document.querySelector('[data-newsletter-status]');

  if (newsletterForm && newsletterStatus) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const emailInput = newsletterForm.querySelector('input[type="email"]');
      const consentInput = newsletterForm.querySelector('input[type="checkbox"]');
      const submitBtn = newsletterForm.querySelector('button[type="submit"]');

      if (!emailInput || !emailInput.value.trim() || !emailInput.checkValidity()) {
        newsletterStatus.textContent = 'Please enter a valid email address.';
        newsletterStatus.classList.add('is-error');
        return;
      }
      if (!consentInput || !consentInput.checked) {
        newsletterStatus.textContent = 'Please tick the box to receive Gladstone updates.';
        newsletterStatus.classList.add('is-error');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      newsletterStatus.textContent = 'Joining...';
      newsletterStatus.classList.remove('is-error');

      fetch(apiRoot + '/v1/public/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.value.trim(),
          consent: true,
          website: '',
          source: 'footer',
        }),
      })
        .then(function (res) {
          if (res.status === 202 || res.ok) {
            newsletterStatus.textContent = 'Thanks for joining! Check your inbox to confirm your subscription.';
            newsletterStatus.classList.remove('is-error');
            newsletterForm.reset();
          } else if (res.status === 429) {
            newsletterStatus.textContent = 'Too many requests. Please try again in a moment.';
            newsletterStatus.classList.add('is-error');
          } else {
            throw new Error('status ' + res.status);
          }
        })
        .catch(function () {
          newsletterStatus.textContent = 'Could not submit right now. Please try again shortly.';
          newsletterStatus.classList.add('is-error');
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }

  /* 6. Live Footer Contact Sync from Admin / Public Catalogue API */
  const footerLocationsEl = document.querySelector('[data-footer-locations]');

  function formatTime12h(hhmm) {
    if (!hhmm || typeof hhmm !== 'string') return '';
    const parts = hhmm.split(':');
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1] || '0', 10);
    if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
    const suffix = h >= 12 ? 'pm' : 'am';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return hour12 + ':' + String(m).padStart(2, '0') + suffix;
  }

  function summariseOpeningHours(rows) {
    if (!Array.isArray(rows) || rows.length === 0) return [];
    const dayNames = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const sorted = rows.slice().sort(function (a, b) {
      return (a.weekday || 0) - (b.weekday || 0);
    });
    const sig = function (r) {
      return r.closed ? 'CLOSED' : formatTime12h(r.openTime) + '\u2013' + formatTime12h(r.closeTime);
    };
    if (sorted.length === 7 && !sorted[0].closed && sorted.every(function (r) { return sig(r) === sig(sorted[0]); })) {
      return ['Open ' + sig(sorted[0]) + ', seven days.'];
    }
    const groups = [];
    sorted.forEach(function (r) {
      const label = sig(r);
      const last = groups[groups.length - 1];
      if (last && last.label === label && last.end + 1 === r.weekday) {
        last.end = r.weekday;
      } else {
        groups.push({ start: r.weekday, end: r.weekday, label: label });
      }
    });
    return groups.map(function (g) {
      const span = g.start === g.end ? dayNames[g.start] : dayNames[g.start] + '\u2013' + dayNames[g.end];
      return g.label === 'CLOSED' ? span + ': Closed' : span + ' ' + g.label;
    });
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function renderFooterLocations(venues, enquiryHref) {
    if (!footerLocationsEl || !Array.isArray(venues) || venues.length === 0) return;
    footerLocationsEl.textContent = '';

    venues.forEach(function (v) {
      const card = el('div', 'footer-location');
      card.appendChild(el('h3', 'footer-location__eyebrow', v.name || 'Level Up Arena'));

      const addressLines = Array.isArray(v.addressLines) ? v.addressLines.slice() : [];
      if (v.directions) addressLines.push(v.directions);
      if (addressLines.length > 0) {
        const addr = el('address', 'footer-location__address');
        addressLines.forEach(function (line) {
          addr.appendChild(el('span', 'footer-location__address-line', line));
        });
        card.appendChild(addr);
      }

      const hoursLines = summariseOpeningHours(v.openingHours);
      hoursLines.forEach(function (line, idx) {
        card.appendChild(el('p', idx === 0 ? 'footer-location__hours' : 'footer-location__hours-next', line));
      });

      let firstContact = true;
      const contactClass = function () {
        const cls = firstContact ? 'footer-location__contact footer-location__contact--first' : 'footer-location__contact';
        firstContact = false;
        return cls;
      };

      const phoneDisplay = v.phone && v.phone.display ? String(v.phone.display).trim() : '';
      const phoneTel = v.phone && v.phone.tel ? String(v.phone.tel).trim() : '';
      if (phoneDisplay) {
        const p = el('p', contactClass());
        p.appendChild(el('span', 'footer-location__label', 'Phone'));
        p.appendChild(document.createTextNode(' '));
        if (phoneTel) {
          const a = el('a', 'footer-location__link', phoneDisplay);
          a.href = 'tel:' + phoneTel;
          p.appendChild(a);
        } else {
          p.appendChild(document.createTextNode(phoneDisplay));
        }
        card.appendChild(p);
      }

      const email = v.email ? String(v.email).trim() : '';
      if (email) {
        const p = el('p', contactClass());
        p.appendChild(el('span', 'footer-location__label', 'Email'));
        p.appendChild(document.createTextNode(' '));
        const a = el('a', 'footer-location__link', email);
        a.href = 'mailto:' + email;
        p.appendChild(a);
        card.appendChild(p);
      }

      if (enquiryHref) {
        const p = el('p', contactClass());
        p.appendChild(el('span', 'footer-location__label', 'Enquiries'));
        p.appendChild(document.createTextNode(' '));
        const a = el('a', 'footer-location__link', 'Send an enquiry');
        a.href = v.slug ? enquiryHref + '?location=' + encodeURIComponent(v.slug) : enquiryHref;
        p.appendChild(a);
        card.appendChild(p);
      }

      if (v.mapsUrl) {
        const p = el('p', contactClass());
        const a = el('a', 'footer-location__link', 'Get directions');
        a.href = v.mapsUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.setAttribute('aria-label', 'Get directions to ' + (v.name || 'Level Up Arena') + ' (opens in a new tab)');
        p.appendChild(a);
        card.appendChild(p);
      }

      footerLocationsEl.appendChild(card);
    });
  }

  function formatAudShort(cents) {
    if (typeof cents !== 'number') return null;
    const dollars = cents / 100;
    return '$' + (Number.isInteger(dollars) ? String(dollars) : dollars.toFixed(2));
  }

  function syncGladstoneDetails(gladstone) {
    if (!gladstone) return;

    // TopBar phone
    const topPhone = document.querySelector('[data-gladstone-phone]');
    if (topPhone && gladstone.phone && gladstone.phone.display) {
      topPhone.textContent = gladstone.phone.display;
      if (gladstone.phone.tel) topPhone.href = 'tel:' + gladstone.phone.tel;
    }

    // #locations card
    const nameEl = document.querySelector('[data-gladstone-name]');
    if (nameEl && gladstone.name) nameEl.textContent = gladstone.name;

    const addrEl = document.querySelector('[data-gladstone-address]');
    if (addrEl && Array.isArray(gladstone.addressLines) && gladstone.addressLines.length > 0) {
      addrEl.textContent = '';
      addrEl.appendChild(document.createTextNode(gladstone.addressLines.join(', ')));
      if (gladstone.directions) {
        addrEl.appendChild(el('span', 'location-card__directions', gladstone.directions));
      }
    }

    const hoursEl = document.querySelector('[data-gladstone-hours]');
    const hoursLines = summariseOpeningHours(gladstone.openingHours);
    if (hoursEl && hoursLines.length > 0) {
      hoursEl.textContent = '';
      const strong = document.createElement('strong');
      strong.textContent = 'Hours:';
      hoursEl.appendChild(strong);
      hoursEl.appendChild(document.createTextNode(' ' + hoursLines.join(' \u00b7 ')));
    }

    const contactEl = document.querySelector('[data-gladstone-contact]');
    if (contactEl && (gladstone.phone || gladstone.email)) {
      contactEl.textContent = '';
      if (gladstone.phone && gladstone.phone.display) {
        const a = el('a', '', gladstone.phone.display);
        a.href = 'tel:' + (gladstone.phone.tel || gladstone.phone.display);
        contactEl.appendChild(a);
      }
      if (gladstone.email) {
        const a = el('a', '', gladstone.email);
        a.href = 'mailto:' + gladstone.email;
        contactEl.appendChild(a);
      }
    }

    const mapsEl = document.querySelector('[data-gladstone-maps]');
    if (mapsEl && gladstone.mapsUrl) mapsEl.href = gladstone.mapsUrl;

    // #pricing rates
    if (Array.isArray(gladstone.rates)) {
      document.querySelectorAll('[data-rate-item][data-rate-blocks]').forEach(function (priceEl) {
        const item = priceEl.getAttribute('data-rate-item');
        const blocks = parseInt(priceEl.getAttribute('data-rate-blocks'), 10);
        const weekdayRow = gladstone.rates.find(function (r) {
          return r.itemKind === 'SESSION_TYPE' && r.item === item && r.durationBlocks === blocks && (r.dayType === 'WEEKDAY' || r.dayType === 'ALL' || !r.dayType);
        });
        const weekendRow = gladstone.rates.find(function (r) {
          return r.itemKind === 'SESSION_TYPE' && r.item === item && r.durationBlocks === blocks && r.dayType === 'WEEKEND';
        });
        const wd = weekdayRow ? formatAudShort(weekdayRow.priceCents) : null;
        const we = weekendRow ? formatAudShort(weekendRow.priceCents) : null;
        if (wd && we) {
          priceEl.textContent = '';
          priceEl.appendChild(document.createTextNode(wd + ' '));
          priceEl.appendChild(el('span', 'pricing-row__sep', '/'));
          priceEl.appendChild(document.createTextNode(' ' + we));
        } else if (wd) {
          priceEl.textContent = wd;
        }
      });
    }
  }

  let lastSyncAt = 0;
  function syncFooterLocations() {
    if (!footerLocationsEl) return;
    const now = Date.now();
    if (now - lastSyncAt < 5000) return;
    lastSyncAt = now;

    const catalogueUrl = apiRoot + '/v1/public/catalogue';
    const enquiryHref = webRoot + '/enquire';

    fetch(catalogueUrl)
      .then(function (res) {
        if (!res.ok) throw new Error('catalogue ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (data && Array.isArray(data.venues) && data.venues.length > 0) {
          renderFooterLocations(data.venues, enquiryHref);
          const gladstone = data.venues.find(function (v) { return v.slug === 'gladstone'; });
          syncGladstoneDetails(gladstone);
        }
      })
      .catch(function () {
        // Keep static fallback HTML if offline or API unavailable
      });
  }

  syncFooterLocations();
  window.addEventListener('focus', syncFooterLocations);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') syncFooterLocations();
  });
})();
