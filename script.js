/* ============================================================
   БААЛ — script.js
   ============================================================ */

/* ===== BURGER / MOBILE NAV ===== */
(function () {
  const burger    = document.getElementById('burger');
  const mobileNav = document.getElementById('mobile-nav');
  if (!burger || !mobileNav) return;

  burger.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileNav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
})();

/* ===== SMOOTH SCROLL for in-page hash links ===== */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const id = link.getAttribute('href').slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const headerH = document.querySelector('.header')?.offsetHeight || 58;
    const top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ===== FILE ATTACH (основная форма КП) ===== */
(function () {
  const input    = document.getElementById('kp-file');
  const labelEl  = document.getElementById('kp-file-label');
  const clearBtn = document.getElementById('kp-file-clear');
  const iconBtn  = document.querySelector('#kp-form .file-attach-btn');
  if (!input || !labelEl) return;

  input.addEventListener('change', () => {
    const f = input.files[0];
    if (!f) return;
    labelEl.textContent = f.name;
    labelEl.classList.add('has-file');
    if (iconBtn)  iconBtn.classList.add('has-file');
    if (clearBtn) clearBtn.hidden = false;
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      labelEl.textContent = 'Прикрепить файл';
      labelEl.classList.remove('has-file');
      if (iconBtn) iconBtn.classList.remove('has-file');
      clearBtn.hidden = true;
    });
  }
})();

/* ===== FORM VALIDATION & SUBMIT ===== */
(function () {
  const form    = document.getElementById('kp-form');
  const success = document.getElementById('form-success');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    // Name
    const nameEl = form.querySelector('#name');
    if (nameEl) {
      const ok = nameEl.value.trim().length >= 2;
      nameEl.classList.toggle('is-error', !ok);
      if (!ok) valid = false;
    }

    // Phone
    const phoneEl = form.querySelector('#phone');
    if (phoneEl) {
      const ok = phoneEl.value.trim().length >= 5;
      phoneEl.classList.toggle('is-error', !ok);
      if (!ok) valid = false;
    }

    // Email
    const emailEl = form.querySelector('#email');
    if (emailEl) {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim());
      emailEl.classList.toggle('is-error', !ok);
      if (!ok) valid = false;
    }

    // Consent
    const consentEl  = form.querySelector('#consent');
    const consentErr = document.getElementById('consent-error');
    if (consentEl) {
      const ok = consentEl.checked;
      if (consentErr) {
        consentErr.style.display = ok ? 'none' : 'block';
      }
      if (!ok) valid = false;
    }

    if (!valid) {
      // Scroll to first error
      const firstErr = form.querySelector('.is-error');
      if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Show success state
    form.style.display = 'none';
    if (success) {
      success.classList.add('is-visible');
      success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  // Clear error on input
  form.querySelectorAll('.form__input').forEach(input => {
    input.addEventListener('input', () => input.classList.remove('is-error'));
  });
})();

/* ===== CATALOG: FILTERS + SEARCH ===== */
(function () {
  const grid       = document.getElementById('catalog-grid');
  const metaEl     = document.getElementById('catalog-meta');
  const emptyEl    = document.getElementById('catalog-empty');
  const resetBtn   = document.getElementById('filters-reset');
  const filterBtns = document.querySelectorAll('.filter-opt[data-filter]');
  const searchInput = document.getElementById('catalog-search-input');
  const clearBtn   = document.getElementById('search-clear');
  const suggList   = document.getElementById('search-suggestions');
  if (!grid) return;

  const active = { brand: '', material: '', type: '', sterile: '' };
  let searchQuery = '';
  const cards = Array.from(grid.querySelectorAll('.product-card[data-brand]'));

  function applyFilters() {
    let visible = 0;
    cards.forEach(card => {
      const filterMatch =
        (!active.brand    || card.dataset.brand    === active.brand)    &&
        (!active.material || card.dataset.material === active.material) &&
        (!active.type     || card.dataset.type     === active.type)     &&
        (!active.sterile  || card.dataset.sterile  === active.sterile);
      const name = (card.querySelector('.product-card__name')?.textContent || '').toLowerCase();
      const searchMatch = !searchQuery || name.includes(searchQuery.toLowerCase());
      const show = filterMatch && searchMatch;
      card.classList.toggle('is-hidden', !show);
      if (show) visible++;
    });
    if (metaEl) metaEl.textContent = `Показано позиций: ${visible}`;
    if (emptyEl) emptyEl.classList.toggle('is-visible', visible === 0);
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.filter;
      const val = btn.dataset.value;
      document.querySelectorAll(`.filter-opt[data-filter="${key}"]`)
        .forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      active[key] = val;
      applyFilters();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      Object.keys(active).forEach(k => { active[k] = ''; });
      filterBtns.forEach(btn => {
        btn.classList.remove('is-active');
        if (btn.dataset.value === '') btn.classList.add('is-active');
      });
      if (searchInput) { searchInput.value = ''; searchQuery = ''; }
      if (clearBtn)    clearBtn.hidden = true;
      if (suggList)    suggList.hidden = true;
      applyFilters();
    });
  }

  /* --- Search --- */
  if (searchInput && suggList) {
    const suggData = cards.map(card => ({
      name:  (card.querySelector('.product-card__name')?.textContent || '').trim(),
      brand: (card.querySelector('.tag-pill')?.textContent || '').trim(),
    })).filter(s => s.name);

    let focusedIdx = -1;

    function buildSuggestions(q) {
      if (!q) { suggList.hidden = true; return; }
      const ql = q.toLowerCase();
      const matches = suggData.filter(s => s.name.toLowerCase().includes(ql)).slice(0, 8);
      if (!matches.length) { suggList.hidden = true; return; }

      suggList.innerHTML = matches.map(s => {
        const idx = s.name.toLowerCase().indexOf(ql);
        const hl  = s.name.slice(0, idx)
          + '<mark>' + s.name.slice(idx, idx + q.length) + '</mark>'
          + s.name.slice(idx + q.length);
        return `<li class="search-suggestion" role="option" data-name="${s.name}">
          <span class="search-suggestion__label">${hl}</span>
          <span class="search-suggestion__brand">${s.brand}</span>
        </li>`;
      }).join('');
      suggList.hidden = false;
      focusedIdx = -1;
    }

    function selectSuggestion(name) {
      searchInput.value = name;
      searchQuery = name;
      suggList.hidden = true;
      if (clearBtn) clearBtn.hidden = false;
      applyFilters();
    }

    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value.trim();
      if (clearBtn) clearBtn.hidden = !searchInput.value;
      buildSuggestions(searchInput.value);
      applyFilters();
    });

    searchInput.addEventListener('keydown', e => {
      if (suggList.hidden) return;
      const items = suggList.querySelectorAll('.search-suggestion');
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        focusedIdx = Math.min(focusedIdx + 1, items.length - 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        focusedIdx = Math.max(focusedIdx - 1, 0);
      } else if (e.key === 'Enter' && focusedIdx >= 0) {
        e.preventDefault();
        selectSuggestion(items[focusedIdx].dataset.name);
        return;
      } else if (e.key === 'Escape') {
        suggList.hidden = true;
        return;
      }
      items.forEach((item, i) => item.classList.toggle('is-focused', i === focusedIdx));
      if (focusedIdx >= 0) items[focusedIdx].scrollIntoView({ block: 'nearest' });
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        clearBtn.hidden = true;
        suggList.hidden = true;
        applyFilters();
        searchInput.focus();
      });
    }

    document.addEventListener('click', e => {
      if (!e.target.closest('.catalog-search')) suggList.hidden = true;
    });

    suggList.addEventListener('click', e => {
      const item = e.target.closest('.search-suggestion');
      if (item) selectSuggestion(item.dataset.name);
    });
  }

  applyFilters();
})();

/* ===== B2B REQUEST SHEET ===== */
(function () {
  const STORAGE_KEY = 'baal_request_v1';

  function escHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function loadItems() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
  }
  function saveItems(arr) { localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); }

  let items = loadItems();

  const overlay       = document.getElementById('request-overlay');
  const closeBtn      = document.getElementById('request-close');
  const specList      = document.getElementById('spec-list');
  const specEmpty     = document.getElementById('spec-empty');
  const requestBar    = document.getElementById('request-bar');
  const barCount      = document.getElementById('request-count');
  const reqForm       = document.getElementById('request-form');
  const reqSuccess    = document.getElementById('request-success');
  const reqFileInput  = document.getElementById('req-file');
  const reqFileLabel  = document.getElementById('req-file-label');
  const reqFileClear  = document.getElementById('req-file-clear');
  const reqFileBtn    = document.querySelector('.file-attach-btn');

  /* ---- State sync ---- */
  function updateBar() {
    if (!requestBar) return;
    requestBar.classList.toggle('is-visible', items.length > 0);
    if (barCount) barCount.textContent = items.length;
  }

  function updateCardButtons() {
    document.querySelectorAll('.js-add-to-request').forEach(btn => {
      const card = btn.closest('.product-card');
      const name = btn.dataset.name || card?.querySelector('.product-card__name')?.textContent.trim() || '';
      const added = items.some(it => it.name === name);
      btn.classList.toggle('is-added', added);
      btn.textContent = added ? '✓ В запросе' : '+ В запрос';
    });
  }

  /* ---- Item operations ---- */
  function addItem(name, brand, sizes) {
    if (items.some(it => it.name === name)) return;
    items.push({ name, brand, sizes: sizes || {} });
    saveItems(items);
    updateBar();
    updateCardButtons();
  }

  function removeItem(name) {
    items = items.filter(it => it.name !== name);
    saveItems(items);
    updateBar();
    updateCardButtons();
    renderSpecList();
  }

  function updateSizes(name, size, qty) {
    const it = items.find(i => i.name === name);
    if (!it) return;
    if (!it.sizes) it.sizes = {};
    if (qty <= 0) delete it.sizes[size];
    else it.sizes[size] = qty;
    saveItems(items);
  }

  /* ---- Header: динамический заголовок и подзаголовок ---- */
  function updateDrawerHeader() {
    const hasItems   = items.length > 0;
    const titleEl    = document.getElementById('req-title');
    const subtitleEl = overlay ? overlay.querySelector('.modal__subtitle') : null;
    const dividerEl  = overlay ? overlay.querySelector('.drawer-divider')  : null;
    if (titleEl)    titleEl.textContent = hasItems ? 'Спецификационный лист' : 'Получить КП';
    if (subtitleEl) subtitleEl.textContent = hasItems
      ? 'Добавьте позиции из каталога, укажите количество и отправьте запрос'
      : 'Оставьте заявку — мы подберём нужные позиции и пришлём предложение за 2 часа';
    if (specEmpty) specEmpty.style.display = 'none';
    if (dividerEl) dividerEl.style.display = hasItems ? '' : 'none';
  }

  /* ---- Spec list render ---- */
  const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

  function renderSpecList() {
    if (!specList) return;
    updateDrawerHeader();
    if (!items.length) {
      specList.innerHTML = '';
      return;
    }

    specList.innerHTML = items.map(it => {
      const sizes = it.sizes || {};
      const chipsHtml = ALL_SIZES.map(s => {
        const isSel = (sizes[s] || 0) > 0;
        return `<button class="size-chip js-spec-size-chip${isSel ? ' is-selected' : ''}" data-size="${escHtml(s)}" type="button">${escHtml(s)}</button>`;
      }).join('');
      const selectedSizes = ALL_SIZES.filter(s => (sizes[s] || 0) > 0);
      const rowsHtml = selectedSizes.map(s => {
        const qty = sizes[s];
        return `
          <div class="spec-size-row" data-size="${escHtml(s)}">
            <span class="spec-size-label">${escHtml(s)}</span>
            <div class="qty-stepper">
              <button class="qty-btn js-spec-qty-minus" type="button" aria-label="Уменьшить">−</button>
              <input class="qty-input" type="number" value="${qty}" min="1" max="9999" aria-label="Количество">
              <button class="qty-btn js-spec-qty-plus" type="button" aria-label="Увеличить">+</button>
            </div>
            <span class="qty-unit">уп.</span>
          </div>`;
      }).join('');
      return `
        <div class="spec-item" data-name="${escHtml(it.name)}">
          <div class="spec-item__head">
            <div class="spec-item__info">
              <span class="spec-item__name">${escHtml(it.name)}</span>
              <span class="spec-item__brand">${escHtml(it.brand)}</span>
            </div>
            <button class="spec-item__remove js-remove-item" type="button" aria-label="Удалить позицию">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M1 1l8 8M9 1L1 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <div class="spec-item__sizes">
            <div class="spec-item__size-chips">${chipsHtml}</div>
            ${selectedSizes.length ? `<div class="spec-item__qty-grid">${rowsHtml}</div>` : ''}
          </div>
        </div>`;
    }).join('');
  }

  /* qty input change (delegated on specList) */
  if (specList) {
    specList.addEventListener('change', e => {
      const inp = e.target.closest('.qty-input');
      if (!inp) return;
      const val = Math.max(1, parseInt(inp.value) || 1);
      inp.value = val;
      const sizeRow  = inp.closest('.spec-size-row');
      const specItem = inp.closest('.spec-item');
      if (sizeRow && specItem) {
        updateSizes(specItem.dataset.name, sizeRow.dataset.size, val);
      }
    });
  }

  /* ---- Drawer open / close ---- */
  function openDrawer() {
    if (!overlay) return;
    renderSpecList();
    overlay.classList.add('is-open');
    overlay.removeAttribute('aria-hidden');
    document.body.style.overflow = 'hidden';
    setTimeout(() => { overlay.querySelector('#req-name')?.focus(); }, 60);
  }

  function closeDrawer() {
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function resetDrawer() {
    if (reqForm) {
      reqForm.reset();
      reqForm.style.display = '';
      reqForm.querySelectorAll('.is-error').forEach(el => el.classList.remove('is-error'));
    }
    if (reqSuccess) reqSuccess.classList.remove('is-visible');
    const consentErr = document.getElementById('req-consent-error');
    if (consentErr) consentErr.style.display = '';
    if (reqFileInput) reqFileInput.value = '';
    if (reqFileLabel) { reqFileLabel.textContent = 'Прикрепить файл'; reqFileLabel.classList.remove('has-file'); }
    if (reqFileClear) reqFileClear.hidden = true;
    if (reqFileBtn)   reqFileBtn.classList.remove('has-file');
  }

  /* ---- File attach ---- */
  if (reqFileInput && reqFileLabel) {
    reqFileInput.addEventListener('change', () => {
      const f = reqFileInput.files[0];
      if (!f) return;
      reqFileLabel.textContent = f.name;
      reqFileLabel.classList.add('has-file');
      if (reqFileBtn)   reqFileBtn.classList.add('has-file');
      if (reqFileClear) reqFileClear.hidden = false;
    });
  }
  if (reqFileClear) {
    reqFileClear.addEventListener('click', () => {
      if (reqFileInput) reqFileInput.value = '';
      if (reqFileLabel) { reqFileLabel.textContent = 'Прикрепить файл'; reqFileLabel.classList.remove('has-file'); }
      if (reqFileBtn)   reqFileBtn.classList.remove('has-file');
      reqFileClear.hidden = true;
    });
  }

  /* ---- Event delegation ---- */
  document.addEventListener('click', e => {
    /* Add / remove from spec sheet */
    const addBtn = e.target.closest('.js-add-to-request');
    if (addBtn) {
      const card  = addBtn.closest('.product-card');
      const name  = addBtn.dataset.name || card?.querySelector('.product-card__name')?.textContent.trim() || '';
      const brand = addBtn.dataset.brand || card?.querySelector('.tag-pill')?.textContent.trim() || '';
      if (addBtn.classList.contains('is-added')) { removeItem(name); }
      else {
        const sizes = (typeof window.__baalGetPageSizes === 'function') ? window.__baalGetPageSizes() : {};
        addItem(name, brand, sizes);
      }
      return;
    }

    /* Open drawer (CTA / footer / hero / bar button) */
    if (e.target.closest('.js-open-request') || e.target.closest('#open-request-btn')) {
      e.preventDefault();
      resetDrawer();
      openDrawer();
      return;
    }

    /* Close: X button */
    if (closeBtn && (e.target === closeBtn || closeBtn.contains(e.target))) { closeDrawer(); return; }

    /* Close: backdrop */
    if (overlay && e.target === overlay) { closeDrawer(); return; }

    /* Remove spec item */
    const removeBtn = e.target.closest('.js-remove-item');
    if (removeBtn) {
      const name = removeBtn.closest('.spec-item')?.dataset.name;
      if (name) removeItem(name);
      return;
    }

    /* Toggle size chip in drawer */
    const specSizeChip = e.target.closest('.js-spec-size-chip');
    if (specSizeChip) {
      const specItem = specSizeChip.closest('.spec-item');
      if (!specItem) return;
      const name = specItem.dataset.name;
      const size = specSizeChip.dataset.size;
      const it = items.find(i => i.name === name);
      if (!it) return;
      if (!it.sizes) it.sizes = {};
      if (it.sizes[size] > 0) delete it.sizes[size];
      else it.sizes[size] = 1;
      saveItems(items);
      renderSpecList();
      return;
    }

    /* Qty − per size in drawer */
    const specMinus = e.target.closest('.js-spec-qty-minus');
    if (specMinus) {
      const sizeRow  = specMinus.closest('.spec-size-row');
      const specItem = specMinus.closest('.spec-item');
      const inp = sizeRow?.querySelector('.qty-input');
      if (inp && sizeRow && specItem) {
        const v = Math.max(1, parseInt(inp.value) - 1);
        inp.value = v;
        updateSizes(specItem.dataset.name, sizeRow.dataset.size, v);
      }
      return;
    }

    /* Qty + per size in drawer */
    const specPlus = e.target.closest('.js-spec-qty-plus');
    if (specPlus) {
      const sizeRow  = specPlus.closest('.spec-size-row');
      const specItem = specPlus.closest('.spec-item');
      const inp = sizeRow?.querySelector('.qty-input');
      if (inp && sizeRow && specItem) {
        const v = Math.min(9999, parseInt(inp.value) + 1);
        inp.value = v;
        updateSizes(specItem.dataset.name, sizeRow.dataset.size, v);
      }
      return;
    }
  });

  /* Escape key */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay?.classList.contains('is-open')) closeDrawer();
  });

  /* Form submit */
  if (reqForm) {
    reqForm.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;

      const nameEl = reqForm.querySelector('#req-name');
      if (nameEl) {
        const ok = nameEl.value.trim().length >= 2;
        nameEl.classList.toggle('is-error', !ok);
        if (!ok) valid = false;
      }
      const phoneEl = reqForm.querySelector('#req-phone');
      if (phoneEl) {
        const ok = phoneEl.value.trim().length >= 5;
        phoneEl.classList.toggle('is-error', !ok);
        if (!ok) valid = false;
      }
      const emailEl = reqForm.querySelector('#req-email');
      if (emailEl) {
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim());
        emailEl.classList.toggle('is-error', !ok);
        if (!ok) valid = false;
      }
      const consentEl  = reqForm.querySelector('#req-consent');
      const consentErr = document.getElementById('req-consent-error');
      if (consentEl) {
        const ok = consentEl.checked;
        if (consentErr) consentErr.style.display = ok ? 'none' : 'block';
        if (!ok) valid = false;
      }

      if (!valid) {
        const firstErr = reqForm.querySelector('.is-error');
        if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      reqForm.style.display = 'none';
      if (reqSuccess) reqSuccess.classList.add('is-visible');
      items = []; saveItems(items); updateBar(); updateCardButtons();
    });

    reqForm.querySelectorAll('.form__input').forEach(inp => {
      inp.addEventListener('input', () => inp.classList.remove('is-error'));
    });
  }

  /* Init */
  updateBar();
  updateCardButtons();
})();

/* ===== PRODUCT PAGE: SIZE PICKER ===== */
(function () {
  const chipsWrap = document.querySelector('.js-size-chips');
  const picker    = document.querySelector('.js-size-qty-picker');
  if (!chipsWrap) return;

  let selected = {};

  function renderPicker() {
    if (!picker) return;
    const active = Array.from(chipsWrap.querySelectorAll('.js-size-chip.is-selected'));
    if (!active.length) { picker.hidden = true; picker.innerHTML = ''; return; }
    picker.hidden = false;
    picker.innerHTML = active.map(chip => {
      const s = chip.dataset.size;
      const qty = selected[s] || 1;
      return `<div class="size-qty-item">
        <span class="size-qty-size">${s}</span>
        <div class="qty-stepper">
          <button class="qty-btn js-page-qty-minus" type="button" data-size="${s}" aria-label="Уменьшить">−</button>
          <input class="qty-input js-page-qty-input" type="number" value="${qty}" min="1" max="9999" data-size="${s}" aria-label="Количество ${s}">
          <button class="qty-btn js-page-qty-plus" type="button" data-size="${s}" aria-label="Увеличить">+</button>
        </div>
        <span class="qty-unit">уп.</span>
      </div>`;
    }).join('');
  }

  function preload() {
    try {
      const stored = JSON.parse(localStorage.getItem('baal_request_v1') || '[]');
      const productName = document.querySelector('.js-add-to-request')?.dataset.name;
      if (!productName) return;
      const existing = stored.find(it => it.name === productName);
      if (existing?.sizes) {
        selected = Object.assign({}, existing.sizes);
        chipsWrap.querySelectorAll('.js-size-chip').forEach(chip => {
          if ((selected[chip.dataset.size] || 0) > 0) chip.classList.add('is-selected');
        });
        renderPicker();
      }
    } catch (_) {}
  }

  chipsWrap.addEventListener('click', e => {
    const chip = e.target.closest('.js-size-chip');
    if (!chip) return;
    const s = chip.dataset.size;
    chip.classList.toggle('is-selected');
    if (chip.classList.contains('is-selected')) {
      if (!selected[s]) selected[s] = 1;
    } else {
      delete selected[s];
    }
    renderPicker();
  });

  if (picker) {
    picker.addEventListener('click', e => {
      const minus = e.target.closest('.js-page-qty-minus');
      const plus  = e.target.closest('.js-page-qty-plus');
      if (!minus && !plus) return;
      const s = (minus || plus).dataset.size;
      const inp = picker.querySelector(`.js-page-qty-input[data-size="${s}"]`);
      if (!inp) return;
      const cur = parseInt(inp.value) || 1;
      if (minus && cur <= 1) {
        delete selected[s];
        const chip = chipsWrap.querySelector(`.js-size-chip[data-size="${s}"]`);
        if (chip) chip.classList.remove('is-selected');
        renderPicker();
      } else {
        const v = minus ? Math.max(1, cur - 1) : Math.min(9999, cur + 1);
        inp.value = v;
        selected[s] = v;
      }
    });

    picker.addEventListener('change', e => {
      const inp = e.target.closest('.js-page-qty-input');
      if (!inp) return;
      const s = inp.dataset.size;
      const v = Math.max(1, parseInt(inp.value) || 1);
      inp.value = v;
      selected[s] = v;
    });
  }

  /* Expose getter so B2B IIFE can read sizes when user clicks "+ В запрос" */
  window.__baalGetPageSizes = () => Object.assign({}, selected);

  preload();
})();

/* ===== CATALOG FILTER MODAL (mobile only) ===== */
(function () {
  const sidebar  = document.querySelector('.catalog-sidebar');
  const openBtn  = document.getElementById('filter-open-btn');
  const applyBtn = document.getElementById('filter-apply-btn');
  const overlay  = document.getElementById('filter-overlay');
  if (!sidebar || !openBtn || !overlay) return;

  function open() {
    sidebar.classList.add('is-open');
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    sidebar.classList.remove('is-open');
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  openBtn.addEventListener('click', open);
  if (applyBtn) applyBtn.addEventListener('click', close);
  overlay.addEventListener('click', close);
})();

/* ===== FAB: появляется после прокрутки hero (мобилка) ===== */
(function () {
  const fab  = document.getElementById('fab-request-btn');
  const hero = document.querySelector('.hero');
  if (!fab || !hero) return;

  function check() {
    fab.classList.toggle('is-visible', hero.getBoundingClientRect().bottom < 0);
  }

  window.addEventListener('scroll', check, { passive: true });
  check();
})();

/* ===== ACTIVE NAV LINK on scroll (homepage only) ===== */
(function () {
  const sections = document.querySelectorAll('section[id], [id="contacts"]');
  const navLinks = document.querySelectorAll('.header__nav-link');
  if (!sections.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach(link => {
        const href = link.getAttribute('href') || '';
        const isActive = href === `#${id}` || href.endsWith(`#${id}`);
        link.classList.toggle('header__nav-link--active', isActive);
      });
    });
  }, { rootMargin: '-20% 0px -70% 0px' });

  sections.forEach(s => io.observe(s));
})();
