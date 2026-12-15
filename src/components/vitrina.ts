import {
  VITRINA_CATEGORIES,
  VITRINA_ITEMS,
  formatMxn,
  type VitrinaCategory,
  type VitrinaItem,
} from '../data/patisserie';
import { Flip, type MotionController } from '../motion/choreography';
import { orderStore } from '../state/orderStore';

function buildCardElement(item: VitrinaItem): HTMLElement {
  const article = document.createElement('article');
  article.className = 'vitrina-card';
  article.dataset.itemId = item.id;
  article.dataset.category = item.category;

  const mediaWrap = document.createElement('div');
  mediaWrap.className = 'plate-media';
  mediaWrap.setAttribute('data-curtain', '');

  const img = document.createElement('img');
  img.src = item.image;
  img.alt = item.imageAlt;
  img.width = 1200;
  img.height = 900;
  img.loading = 'lazy';
  img.decoding = 'async';
  mediaWrap.appendChild(img);

  const body = document.createElement('div');
  body.className = 'vitrina-body';

  const metaRow = document.createElement('div');
  metaRow.className = 'vitrina-meta-row';

  const catSpan = document.createElement('span');
  catSpan.className = 'spec-mono';
  catSpan.textContent = item.categoryLabel;

  const leadSpan = document.createElement('span');
  leadSpan.className =
    item.leadHours === 0 ? 'lead-tag lead-tag--today' : 'lead-tag lead-tag--advance';
  leadSpan.textContent = item.leadBadge;

  metaRow.append(catSpan, leadSpan);

  const title = document.createElement('h3');
  title.textContent = item.name;

  const desc = document.createElement('p');
  desc.className = 'vitrina-desc';
  desc.textContent = item.description;

  const notes = document.createElement('p');
  notes.className = 'vitrina-notes';
  notes.textContent = `${item.notes} · ${item.weightOrSize}`;

  const footer = document.createElement('div');
  footer.className = 'vitrina-footer';

  const priceGroup = document.createElement('div');
  priceGroup.className = 'vitrina-price-group';

  const priceEl = document.createElement('span');
  priceEl.className = 'vitrina-price';
  priceEl.textContent = formatMxn(item.priceMxn);

  const servingsEl = document.createElement('span');
  servingsEl.className = 'spec-mono';
  servingsEl.textContent = item.servings;

  priceGroup.append(priceEl, servingsEl);

  const actionSlot = document.createElement('div');
  actionSlot.className = 'vitrina-action-slot';

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn btn-secondary';
  addBtn.dataset.action = 'add';
  addBtn.textContent = 'Agregar a charola';
  addBtn.setAttribute('aria-label', `Agregar ${item.name} a la charola`);

  const stepper = document.createElement('div');
  stepper.className = 'qty-stepper';
  stepper.hidden = true;
  stepper.setAttribute('role', 'group');
  stepper.setAttribute('aria-label', `Cantidad de ${item.name}`);

  const decBtn = document.createElement('button');
  decBtn.type = 'button';
  decBtn.className = 'qty-btn';
  decBtn.dataset.action = 'dec';
  decBtn.textContent = '−';
  decBtn.setAttribute('aria-label', `Quitar una unidad de ${item.name}`);

  const qtyVal = document.createElement('span');
  qtyVal.className = 'qty-val';
  qtyVal.dataset.qtyVal = '';
  qtyVal.textContent = '0';

  const incBtn = document.createElement('button');
  incBtn.type = 'button';
  incBtn.className = 'qty-btn';
  incBtn.dataset.action = 'inc';
  incBtn.textContent = '+';
  incBtn.setAttribute('aria-label', `Agregar una unidad más de ${item.name}`);

  stepper.append(decBtn, qtyVal, incBtn);
  actionSlot.append(addBtn, stepper);
  footer.append(priceGroup, actionSlot);

  body.append(metaRow, title, desc, notes, footer);
  article.append(mediaWrap, body);

  addBtn.addEventListener('click', () => {
    orderStore.addVitrinaItem(item);
    incBtn.focus();
  });

  decBtn.addEventListener('click', () => {
    const prevQty = orderStore.getVitrinaQuantity(item.id);
    orderStore.decrementVitrinaItem(item.id);
    if (prevQty <= 1) {
      addBtn.focus();
    }
  });

  incBtn.addEventListener('click', () => {
    orderStore.addVitrinaItem(item);
  });

  return article;
}

export function initVitrina(motion: MotionController): void {
  const filterBar = document.getElementById('vitrina-filter-bar');
  const grid = document.getElementById('vitrina-grid');
  const countLabel = document.getElementById('vitrina-count');
  const liveAnnouncer = document.getElementById('vitrina-live');
  if (!filterBar || !grid) return;

  // Mount filter buttons once
  const tabButtons: HTMLButtonElement[] = [];
  VITRINA_CATEGORIES.forEach((cat, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filter-tab';
    btn.dataset.category = cat.id;
    btn.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');
    btn.textContent = cat.label;
    filterBar.appendChild(btn);
    tabButtons.push(btn);
  });

  // Mount every vitrina card once (zero innerHTML nuking on filters or cart updates)
  const cardMap = new Map<string, HTMLElement>();
  const fragment = document.createDocumentFragment();
  for (const item of VITRINA_ITEMS) {
    const card = buildCardElement(item);
    cardMap.set(item.id, card);
    fragment.appendChild(card);
  }
  grid.appendChild(fragment);

  const cards = Array.from(cardMap.values());
  let activeCategory: VitrinaCategory = 'todos';

  const updateCount = (visibleCount: number, label: string) => {
    if (countLabel) {
      countLabel.textContent = `${visibleCount} ${visibleCount === 1 ? 'pieza' : 'piezas'}`;
    }
    if (liveAnnouncer) {
      liveAnnouncer.textContent = `Mostrando ${visibleCount} piezas en ${label}.`;
    }
  };

  const applyFilter = (category: VitrinaCategory, label: string) => {
    if (category === activeCategory) return;
    activeCategory = category;

    tabButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.category === category ? 'true' : 'false');
    });

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = prefersReduced ? null : Flip.getState(cards);

    let visibleCount = 0;
    for (const card of cards) {
      const match = category === 'todos' || card.dataset.category === category;
      card.classList.toggle('is-filtered-out', !match);
      if (match) visibleCount += 1;
    }

    updateCount(visibleCount, label);

    if (state) {
      Flip.from(state, {
        duration: 0.44,
        ease: 'power2.out',
        scale: false,
        absolute: false,
        onComplete: () => motion.refresh(),
      });
    } else {
      motion.refresh();
    }
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = (btn.dataset.category as VitrinaCategory) ?? 'todos';
      applyFilter(cat, btn.textContent ?? 'vitrina');
    });
  });

  // Surgical per-card quantity patching on orderStore changes
  orderStore.subscribe(() => {
    for (const item of VITRINA_ITEMS) {
      const card = cardMap.get(item.id);
      if (!card) continue;
      const qty = orderStore.getVitrinaQuantity(item.id);
      const addBtn = card.querySelector<HTMLButtonElement>('[data-action="add"]');
      const stepper = card.querySelector<HTMLElement>('.qty-stepper');
      const qtyVal = card.querySelector<HTMLElement>('[data-qty-val]');
      if (addBtn && stepper && qtyVal) {
        addBtn.hidden = qty > 0;
        stepper.hidden = qty === 0;
        qtyVal.textContent = String(qty);
      }
    }
  });

  updateCount(VITRINA_ITEMS.length, 'Toda la vitrina');
}
