/**
 * Hoy Hay Café — Lógica interactiva principal
 * Incluye: estado en vivo (Cochabamba), carta filtrable, selección para consulta,
 * selector de sucursales, validación y generador de reservas por WhatsApp.
 */

'use strict';

(() => {
  /* ========================================================================
     Datos de la carta (basado en la propuesta gastronómica de @hoyhay.bo)
     ======================================================================== */
  const MENU_ITEMS = [
    {
      id: 'espresso-doble',
      category: 'cafe',
      categoryLabel: 'Café de Especialidad',
      tag: 'Origen boliviano',
      name: 'Espresso Doble y Americano',
      description: 'Extracción calibrada con granos bolivianos de altura, cuerpo balanceado y notas a cacao y caramelo.',
      note: 'Caliente o con hielo'
    },
    {
      id: 'capuchino-casa',
      category: 'cafe',
      categoryLabel: 'Café de Especialidad',
      tag: 'Clásico de barra',
      name: 'Capuchino y Flat White',
      description: 'Leche texturizada al momento sobre base de espresso doble. Disponible con leche vegetal.',
      note: 'Opción sin lactosa'
    },
    {
      id: 'metodos-filtrados',
      category: 'cafe',
      categoryLabel: 'Café de Especialidad',
      tag: 'Extracción manual',
      name: 'Métodos Filtrados (V60 / Chemex)',
      description: 'Preparación lenta para resaltar acidez limpia, dulzor natural y perfiles florales o frutales.',
      note: 'Consultar lote del día'
    },
    {
      id: 'frappes-frios',
      category: 'cafe',
      categoryLabel: 'Café de Especialidad',
      tag: 'Bebida fría',
      name: 'Iced Latte y Frappés',
      description: 'Alternativas frías a base de espresso de especialidad, ideales para las tardes en Cochabamba.',
      note: 'Para mesa o llevar'
    },
    {
      id: 'sandwiches-masa-madre',
      category: 'salado',
      categoryLabel: 'Desayuno y Salados',
      tag: 'Cocina de día',
      name: 'Sándwiches en Pan Artesanal',
      description: 'Combinaciones frescas preparadas al momento con quesos, vegetales de estación y proteínas curadas.',
      note: 'Opciones vegetarianas'
    },
    {
      id: 'marraqueta-boliviana',
      category: 'salado',
      categoryLabel: 'Desayuno y Salados',
      tag: 'Tradición local',
      name: 'Marraqueta y Desayunos',
      description: 'Desayunos completos con marraqueta crocante, quesillo, palta, huevos al gusto y café de la casa.',
      note: 'Disponible en la mañana'
    },
    {
      id: 'quiche-empanadas',
      category: 'salado',
      categoryLabel: 'Desayuno y Salados',
      tag: 'Recién horneado',
      name: 'Quiche del Día y Empanadas',
      description: 'Masa quebrada artesanal y empanadas horneadas con rellenos tradicionales de la cocina local.',
      note: 'Lotes limitados'
    },
    {
      id: 'cunapes-rollo-queso',
      category: 'reposteria',
      categoryLabel: 'Repostería',
      tag: 'Favorito de la casa',
      name: 'Cuñapés y Rollo de Queso',
      description: 'Horneados en lotes pequeños durante la jornada para servirlos tibios junto a tu café.',
      note: 'Libre de gluten (cuñapé)'
    },
    {
      id: 'torta-chocolate-queques',
      category: 'reposteria',
      categoryLabel: 'Repostería',
      tag: 'Pastelería casera',
      name: 'Torta de Chocolate y Queques',
      description: 'Porciones generosas de repostería casera con cacao boliviano, cítricos y frutas de temporada.',
      note: 'Consultar porción entera'
    },
    {
      id: 'rollitos-canela',
      category: 'reposteria',
      categoryLabel: 'Repostería',
      tag: 'Horneado diario',
      name: 'Rollitos de Canela',
      description: 'Masa suave fermentada lentamente con canela aromática y glaseado ligero.',
      note: 'Ideal para compartir'
    },
    {
      id: 'cafe-en-grano',
      category: 'almacen',
      categoryLabel: 'Almacén Local',
      tag: 'Para llevar a casa',
      name: 'Café Boliviano en Grano o Molido',
      description: 'Bolsas de tostadores nacionales seleccionados. Te ayudamos a elegir la molienda según tu cafetera.',
      note: 'Asesoría en barra'
    },
    {
      id: 'productos-bolivianos',
      category: 'almacen',
      categoryLabel: 'Almacén Local',
      tag: 'Emprendimientos',
      name: 'Curaduría de Productos Locales',
      description: 'Chocolates de origen, mermeladas artesanales, mieles, infusiones y objetos de diseño boliviano.',
      note: 'Stock rotativo'
    }
  ];

  const BRANCH_INFO = {
    recoleta: {
      name: 'La Recoleta (Blvd. de la Recoleta #575)',
      whatsapp: '59176025013'
    },
    aranjuez: {
      name: 'Paseo Aranjuez',
      whatsapp: '59176025013',
      linktree: 'https://linktr.ee/hoyhay.bo'
    }
  };

  /* Estado de la aplicación */
  const state = {
    activeCategory: 'all',
    searchQuery: '',
    selectedMenuIds: new Set(),
    lastSummaryText: ''
  };

  /* ========================================================================
     Referencias al DOM
     ======================================================================== */
  const dom = {
    liveStatus: document.getElementById('live-status'),
    menuToggle: document.getElementById('menu-toggle'),
    mobileDrawer: document.getElementById('mobile-drawer'),
    menuGrid: document.getElementById('menu-grid'),
    menuEmpty: document.getElementById('menu-empty'),
    menuTabs: document.querySelectorAll('.menu-tab'),
    menuSearch: document.getElementById('menu-search'),
    resetMenuFilter: document.getElementById('reset-menu-filter'),
    selectionBar: document.getElementById('menu-selection-bar'),
    selectionCount: document.getElementById('selection-count'),
    clearSelectionBtn: document.getElementById('clear-selection'),
    branchButtons: document.querySelectorAll('.select-branch-btn'),
    reservationForm: document.getElementById('reservation-form'),
    reservationSummary: document.getElementById('reservation-summary'),
    summaryCode: document.getElementById('summary-code'),
    summaryList: document.getElementById('summary-list'),
    summaryWhatsappLink: document.getElementById('summary-whatsapp-link'),
    copySummaryBtn: document.getElementById('copy-summary-btn'),
    copyFeedback: document.getElementById('copy-feedback'),
    editReservationBtn: document.getElementById('edit-reservation-btn'),
    resBranch: document.getElementById('res-branch'),
    resZone: document.getElementById('res-zone'),
    resDate: document.getElementById('res-date'),
    resTime: document.getElementById('res-time'),
    resGuests: document.getElementById('res-guests'),
    resName: document.getElementById('res-name'),
    resPhone: document.getElementById('res-phone'),
    resNotes: document.getElementById('res-notes'),
    guestsMinus: document.getElementById('guests-minus'),
    guestsPlus: document.getElementById('guests-plus'),
    timeChips: document.querySelectorAll('.time-chip'),
    currentYear: document.getElementById('current-year')
  };

  /* ========================================================================
     1. Estado en vivo según horario de Cochabamba (UTC-4)
     ======================================================================== */
  function updateLiveStatus() {
    if (!dom.liveStatus) return;

    try {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/La_Paz',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });

      const parts = formatter.formatToParts(now);
      const getPart = (type) => parts.find((p) => p.type === type)?.value || '';
      const weekday = getPart('weekday');
      const hour = parseInt(getPart('hour'), 10);
      const minute = parseInt(getPart('minute'), 10);
      const currentMinutes = hour * 60 + minute;

      const isSunday = weekday === 'Sun';
      const openMinutes = isSunday ? 8 * 60 + 30 : 8 * 60;
      const closeMinutes = isSunday ? 20 * 60 + 30 : 21 * 60;
      const isOpen = currentMinutes >= openMinutes && currentMinutes < closeMinutes;

      const labelEl = dom.liveStatus.querySelector('.status-label');
      dom.liveStatus.classList.toggle('is-open', isOpen);
      dom.liveStatus.classList.toggle('is-closed', !isOpen);

      if (labelEl) {
        labelEl.textContent = isOpen
          ? 'La Recoleta · Abierto ahora'
          : 'La Recoleta · Cerrado ahora';
      }
    } catch {
      dom.liveStatus.style.display = 'none';
    }
  }

  /* ========================================================================
     2. Navegación móvil
     ======================================================================== */
  function initMobileMenu() {
    if (!dom.menuToggle || !dom.mobileDrawer) return;

    const closeDrawer = () => {
      dom.mobileDrawer.hidden = true;
      dom.menuToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    const openDrawer = () => {
      dom.mobileDrawer.hidden = false;
      dom.menuToggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };

    dom.menuToggle.addEventListener('click', () => {
      const isOpen = dom.menuToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    dom.mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !dom.mobileDrawer.hidden) {
        closeDrawer();
        dom.menuToggle.focus();
      }
    });
  }

  /* ========================================================================
     3. Carta interactiva y selección para consulta
     ======================================================================== */
  function normalizeText(value) {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function renderMenu() {
    if (!dom.menuGrid) return;

    const query = normalizeText(state.searchQuery.trim());
    const filtered = MENU_ITEMS.filter((item) => {
      const matchesCategory = state.activeCategory === 'all' || item.category === state.activeCategory;
      if (!matchesCategory) return false;
      if (!query) return true;

      const haystack = normalizeText(`${item.name} ${item.description} ${item.tag} ${item.categoryLabel}`);
      return haystack.includes(query);
    });

    dom.menuGrid.innerHTML = '';

    if (filtered.length === 0) {
      dom.menuEmpty.hidden = false;
      return;
    }

    dom.menuEmpty.hidden = true;

    const fragment = document.createDocumentFragment();

    filtered.forEach((item) => {
      const isSelected = state.selectedMenuIds.has(item.id);
      const card = document.createElement('article');
      card.className = `menu-item-card${isSelected ? ' is-selected' : ''}`;

      card.innerHTML = `
        <div>
          <div class="menu-item-meta">
            <span class="menu-item-cat">${item.categoryLabel}</span>
            <span class="menu-item-tag">${item.tag}</span>
          </div>
          <h3 class="menu-item-title">${item.name}</h3>
          <p class="menu-item-desc">${item.description}</p>
        </div>
        <div class="menu-item-footer">
          <span class="menu-item-note">${item.note}</span>
          <button
            class="menu-select-btn"
            type="button"
            data-item-id="${item.id}"
            aria-pressed="${isSelected ? 'true' : 'false'}"
          >
            ${isSelected ? 'Incluido en consulta' : 'Incluir en consulta'}
          </button>
        </div>
      `;

      fragment.appendChild(card);
    });

    dom.menuGrid.appendChild(fragment);
    updateSelectionBar();
  }

  function updateSelectionBar() {
    if (!dom.selectionBar || !dom.selectionCount) return;

    const count = state.selectedMenuIds.size;
    dom.selectionBar.hidden = count === 0;
    dom.selectionCount.textContent = count === 1
      ? '1 producto seleccionado'
      : `${count} productos seleccionados`;
  }

  function initMenuControls() {
    dom.menuTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        dom.menuTabs.forEach((t) => {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        state.activeCategory = tab.dataset.category || 'all';
        renderMenu();
      });
    });

    if (dom.menuSearch) {
      dom.menuSearch.addEventListener('input', (event) => {
        state.searchQuery = event.target.value;
        renderMenu();
      });
    }

    if (dom.resetMenuFilter) {
      dom.resetMenuFilter.addEventListener('click', () => {
        state.activeCategory = 'all';
        state.searchQuery = '';
        if (dom.menuSearch) dom.menuSearch.value = '';
        dom.menuTabs.forEach((t) => {
          const isAll = t.dataset.category === 'all';
          t.classList.toggle('is-active', isAll);
          t.setAttribute('aria-selected', isAll ? 'true' : 'false');
        });
        renderMenu();
      });
    }

    if (dom.menuGrid) {
      dom.menuGrid.addEventListener('click', (event) => {
        const btn = event.target.closest('.menu-select-btn');
        if (!btn) return;
        const id = btn.dataset.itemId;
        if (!id) return;

        if (state.selectedMenuIds.has(id)) {
          state.selectedMenuIds.delete(id);
        } else {
          state.selectedMenuIds.add(id);
        }
        renderMenu();
      });
    }

    if (dom.clearSelectionBtn) {
      dom.clearSelectionBtn.addEventListener('click', () => {
        state.selectedMenuIds.clear();
        renderMenu();
      });
    }
  }

  /* ========================================================================
     4. Sistema de reservaciones y validación
     ======================================================================== */
  function getTodayLocalISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    return new Intl.DateTimeFormat('es-BO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(dateObj);
  }

  function setFieldError(inputEl, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (errorEl) errorEl.textContent = message;
    if (inputEl) inputEl.classList.toggle('is-invalid', Boolean(message));
  }

  function generateReferenceCode() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `HH-${num}`;
  }

  function initReservationControls() {
    if (!dom.reservationForm) return;

    const todayISO = getTodayLocalISO();
    if (dom.resDate) {
      dom.resDate.min = todayISO;
      dom.resDate.value = todayISO;
    }

    /* Botones de sucursal en la sección Sucursales */
    dom.branchButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const branch = btn.dataset.branch;
        if (branch && dom.resBranch) {
          dom.resBranch.value = branch;
        }
        document.getElementById('reservas')?.scrollIntoView({ behavior: 'smooth' });
        dom.resName?.focus({ preventScroll: true });
      });
    });

    /* Stepper de personas */
    if (dom.guestsMinus && dom.guestsPlus && dom.resGuests) {
      dom.guestsMinus.addEventListener('click', () => {
        const current = parseInt(dom.resGuests.value, 10) || 2;
        if (current > 1) dom.resGuests.value = String(current - 1);
      });

      dom.guestsPlus.addEventListener('click', () => {
        const current = parseInt(dom.resGuests.value, 10) || 2;
        if (current < 20) dom.resGuests.value = String(current + 1);
      });
    }

    /* Chips de horario */
    dom.timeChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const time = chip.dataset.time;
        if (!time || !dom.resTime) return;
        dom.resTime.value = time;
        dom.timeChips.forEach((c) => c.classList.remove('is-selected'));
        chip.classList.add('is-selected');
        setFieldError(dom.resTime, 'error-time', '');
      });
    });

    if (dom.resTime) {
      dom.resTime.addEventListener('input', () => {
        dom.timeChips.forEach((c) => {
          c.classList.toggle('is-selected', c.dataset.time === dom.resTime.value);
        });
      });
    }

    /* Envío del formulario */
    dom.reservationForm.addEventListener('submit', (event) => {
      event.preventDefault();

      let isValid = true;
      const nameVal = dom.resName.value.trim();
      const phoneVal = dom.resPhone.value.trim();
      const dateVal = dom.resDate.value;
      const timeVal = dom.resTime.value;

      if (nameVal.length < 2) {
        setFieldError(dom.resName, 'error-name', 'Ingresa tu nombre completo.');
        isValid = false;
      } else {
        setFieldError(dom.resName, 'error-name', '');
      }

      const digitsOnly = phoneVal.replace(/\D/g, '');
      if (digitsOnly.length < 7) {
        setFieldError(dom.resPhone, 'error-phone', 'Ingresa un número de teléfono o WhatsApp válido.');
        isValid = false;
      } else {
        setFieldError(dom.resPhone, 'error-phone', '');
      }

      if (!dateVal || dateVal < todayISO) {
        setFieldError(dom.resDate, 'error-date', 'Selecciona una fecha válida desde hoy.');
        isValid = false;
      } else {
        setFieldError(dom.resDate, 'error-date', '');
      }

      if (!timeVal) {
        setFieldError(dom.resTime, 'error-time', 'Indica un horario para tu visita.');
        isValid = false;
      } else {
        setFieldError(dom.resTime, 'error-time', '');
      }

      if (!isValid) return;

      const branchKey = dom.resBranch.value;
      const branchObj = BRANCH_INFO[branchKey] || BRANCH_INFO.recoleta;
      const guestsVal = dom.resGuests.value;
      const zoneVal = dom.resZone.value;
      const notesVal = dom.resNotes.value.trim();
      const refCode = generateReferenceCode();
      const readableDate = formatDisplayDate(dateVal);

      const selectedNames = Array.from(state.selectedMenuIds)
        .map((id) => MENU_ITEMS.find((item) => item.id === id)?.name)
        .filter(Boolean);

      const summaryRows = [
        ['Sucursal', branchObj.name],
        ['Fecha', readableDate],
        ['Hora', timeVal],
        ['Personas', `${guestsVal} ${guestsVal === '1' ? 'persona' : 'personas'}`],
        ['Espacio', zoneVal],
        ['Nombre', nameVal],
        ['Teléfono', phoneVal]
      ];

      if (selectedNames.length > 0) {
        summaryRows.push(['Consulta de carta', selectedNames.join(', ')]);
      }

      if (notesVal) {
        summaryRows.push(['Notas', notesVal]);
      }

      dom.summaryCode.textContent = refCode;
      dom.summaryList.innerHTML = summaryRows
        .map(([label, val]) => `<div><dt>${label}</dt><dd>${val}</dd></div>`)
        .join('');

      const messageLines = [
        `Hola Hoy Hay, quisiera solicitar una reserva (${refCode}):`,
        `- Sucursal: ${branchObj.name}`,
        `- Fecha: ${readableDate}`,
        `- Hora: ${timeVal}`,
        `- Personas: ${guestsVal}`,
        `- Espacio preferido: ${zoneVal}`,
        `- A nombre de: ${nameVal}`,
        `- Contacto: ${phoneVal}`
      ];

      if (selectedNames.length > 0) {
        messageLines.push(`- Productos de interés: ${selectedNames.join(', ')}`);
      }
      if (notesVal) {
        messageLines.push(`- Notas: ${notesVal}`);
      }

      const fullMessage = messageLines.join('\n');
      state.lastSummaryText = fullMessage;

      const whatsappUrl = `https://wa.me/${branchObj.whatsapp}?text=${encodeURIComponent(fullMessage)}`;
      dom.summaryWhatsappLink.href = whatsappUrl;

      dom.reservationForm.hidden = true;
      dom.reservationSummary.hidden = false;
      dom.copyFeedback.textContent = '';
    });

    if (dom.editReservationBtn) {
      dom.editReservationBtn.addEventListener('click', () => {
        dom.reservationSummary.hidden = true;
        dom.reservationForm.hidden = false;
      });
    }

    if (dom.copySummaryBtn) {
      dom.copySummaryBtn.addEventListener('click', async () => {
        if (!state.lastSummaryText) return;
        try {
          await navigator.clipboard.writeText(state.lastSummaryText);
          dom.copyFeedback.textContent = 'Texto de reserva copiado al portapapeles.';
        } catch {
          dom.copyFeedback.textContent = 'No se pudo copiar automáticamente. Usa el botón de WhatsApp.';
        }
      });
    }
  }

  /* ========================================================================
     5. Animación sutil al hacer scroll
     ======================================================================== */
  function initScrollReveal() {
    const elements = document.querySelectorAll('[data-reveal]');
    if (!elements.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     Inicialización
     ======================================================================== */
  function init() {
    if (dom.currentYear) {
      dom.currentYear.textContent = String(new Date().getFullYear());
    }

    updateLiveStatus();
    setInterval(updateLiveStatus, 60000);

    initMobileMenu();
    initMenuControls();
    renderMenu();
    initReservationControls();
    initScrollReveal();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
