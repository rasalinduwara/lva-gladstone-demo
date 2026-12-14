/* ==========================================================================
   Level Up Arena — Gladstone Interactive Controls
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Desktop Activities Dropdown */
  const dropdownBtn = document.querySelector('[data-dropdown-toggle]');
  const dropdownMenu = document.querySelector('[data-dropdown-menu]');

  function closeDropdown() {
    if (!dropdownBtn || !dropdownMenu) return;
    dropdownBtn.setAttribute('aria-expanded', 'false');
    dropdownMenu.classList.remove('is-open');
  }

  if (dropdownBtn && dropdownMenu) {
    dropdownBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      const isOpen = dropdownBtn.getAttribute('aria-expanded') === 'true';
      dropdownBtn.setAttribute('aria-expanded', String(!isOpen));
      dropdownMenu.classList.toggle('is-open', !isOpen);
    });

    dropdownMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDropdown);
    });

    document.addEventListener('click', function (e) {
      if (!dropdownMenu.contains(e.target) && e.target !== dropdownBtn) {
        closeDropdown();
      }
    });
  }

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

  /* 5. Newsletter Form */
  const newsletterForm = document.querySelector('[data-newsletter-form]');
  const newsletterStatus = document.querySelector('[data-newsletter-status]');

  if (newsletterForm && newsletterStatus) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const emailInput = newsletterForm.querySelector('input[type="email"]');
      const consentInput = newsletterForm.querySelector('input[type="checkbox"]');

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

      newsletterStatus.textContent = 'Thanks for joining! We will keep you posted on Level Up Arena Gladstone.';
      newsletterStatus.classList.remove('is-error');
      newsletterForm.reset();
    });
  }
})();
