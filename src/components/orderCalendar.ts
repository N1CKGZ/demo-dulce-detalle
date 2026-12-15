import {
  DELIVERY_FEE_MXN,
  OPERATING_HOURS,
  WHATSAPP_NUMBER,
  formatMxn,
  type LeadTimeHours,
} from '../data/patisserie';
import type { MotionController } from '../motion/choreography';
import { orderStore, type OrderLineItem } from '../state/orderStore';
import { getFocusableElements, trapFocusInContainer } from './focusTrap';

type DeliveryMode = 'pickup' | 'delivery';

interface CalendarDayOption {
  readonly isoKey: string;
  readonly date: Date;
  readonly weekdayShort: string;
  readonly dayNum: string;
  readonly monthShort: string;
  readonly fullLabel: string;
  readonly enabled: boolean;
  readonly disabledReason: string;
  readonly slots: readonly string[];
}

const WEEKDAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const WEEKDAYS_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTHS_LONG = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const TUE_SAT_SLOTS = ['10:00', '11:30', '13:00', '15:00', '16:30', '18:00', '19:00'] as const;
const SUNDAY_SLOTS = ['10:30', '12:00', '13:30', '15:00'] as const;

function toIsoDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function slotTimestamp(baseDate: Date, slot: string): number {
  const [h, m] = slot.split(':').map(Number);
  return new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), h, m, 0, 0).getTime();
}

function buildCalendarDays(leadHours: LeadTimeHours, now: Date): CalendarDayOption[] {
  const minPrepHours = leadHours === 0 ? 2 : leadHours;
  const earliestReadyMs = now.getTime() + minPrepHours * 3600 * 1000;
  const days: CalendarDayOption[] = [];

  for (let offset = 0; offset < 12; offset += 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12, 0, 0, 0);
    const weekday = d.getDay();
    const isoKey = toIsoDateKey(d);
    const weekdayShort = WEEKDAYS_SHORT[weekday];
    const dayNum = String(d.getDate());
    const monthShort = MONTHS_SHORT[d.getMonth()];
    const fullLabel = `${WEEKDAYS_LONG[weekday]} ${d.getDate()} de ${MONTHS_LONG[d.getMonth()]}`;

    if (weekday === OPERATING_HOURS.closedWeekday) {
      days.push({
        isoKey,
        date: d,
        weekdayShort,
        dayNum,
        monthShort,
        fullLabel,
        enabled: false,
        disabledReason: 'Cerrado',
        slots: [],
      });
      continue;
    }

    const baseSlots = weekday === 0 ? SUNDAY_SLOTS : TUE_SAT_SLOTS;
    const validSlots = baseSlots.filter((slot) => slotTimestamp(d, slot) >= earliestReadyMs);

    if (validSlots.length === 0) {
      const reason = offset === 0 && leadHours === 0 ? 'Corte pasado' : `Req. ${leadHours} h`;
      days.push({
        isoKey,
        date: d,
        weekdayShort,
        dayNum,
        monthShort,
        fullLabel,
        enabled: false,
        disabledReason: reason,
        slots: [],
      });
      continue;
    }

    days.push({
      isoKey,
      date: d,
      weekdayShort,
      dayNum,
      monthShort,
      fullLabel,
      enabled: true,
      disabledReason: offset === 0 ? 'Hoy' : monthShort,
      slots: validSlots,
    });
  }

  return days;
}

function leadTimeExplanation(leadHours: LeadTimeHours, earliestDay: CalendarDayOption | undefined): string {
  const nextLabel = earliestDay ? `${earliestDay.fullLabel} desde las ${earliestDay.slots[0]} h` : 'próximo día hábil';
  if (leadHours === 72) {
    return `Tu pedido incluye un pastel de 2 pisos: requiere 72 h de horneado, armado estructural y cadena fría. Primera fecha disponible: ${nextLabel}.`;
  }
  if (leadHours === 48) {
    return `Tu pedido incluye repostería bajo encargo o pastel personalizado: requiere 48 h de obrador. Primera fecha disponible: ${nextLabel}.`;
  }
  if (leadHours === 24) {
    return `Tu selección incluye piezas con 24 h de anticipación. Primera fecha disponible: ${nextLabel}.`;
  }
  return `Piezas de vitrina del día (lunes cerrado; corte de mismo día sujeto a horario). Primera entrega disponible: ${nextLabel}.`;
}

function renderOrderLineRows(container: HTMLElement, items: readonly OrderLineItem[]): void {
  container.replaceChildren();
  if (items.length === 0) {
    const emptyBox = document.createElement('div');
    emptyBox.className = 'tray-empty-box';

    const p = document.createElement('p');
    p.textContent =
      'Tu charola está vacía. Agrega piezas de nuestra vitrina del día o diseña un pastel personalizado para calcular tu fecha exacta de horno.';

    const linksRow = document.createElement('div');
    linksRow.className = 'order-actions-row';

    const vitrinaLink = document.createElement('a');
    vitrinaLink.href = '#vitrina';
    vitrinaLink.className = 'btn btn-subtle';
    vitrinaLink.textContent = 'Ver vitrina';

    const builderLink = document.createElement('a');
    builderLink.href = '#cotizador';
    builderLink.className = 'btn btn-subtle';
    builderLink.textContent = 'Diseñar pastel';

    linksRow.append(vitrinaLink, builderLink);
    emptyBox.append(p, linksRow);
    container.appendChild(emptyBox);
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const line of items) {
    const row = document.createElement('div');
    row.className = 'tray-row';

    const info = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'tray-row-title';
    title.textContent = line.name;

    const meta = document.createElement('div');
    meta.className = 'tray-row-meta';
    const leadLabel = line.leadHours === 0 ? 'Disponible hoy' : `Req. ${line.leadHours} h`;
    meta.textContent = `${line.summary} · ${leadLabel}`;

    info.append(title, meta);

    const controls = document.createElement('div');
    controls.className = 'tray-row-controls';

    const price = document.createElement('span');
    price.className = 'tray-row-price';
    price.textContent = formatMxn(line.unitPriceMxn * line.quantity);

    const actions = document.createElement('div');
    actions.className = 'tray-mini-actions';

    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.className = 'mini-qty-btn';
    decBtn.textContent = '−';
    decBtn.setAttribute('aria-label', `Disminuir cantidad de ${line.name}`);
    decBtn.addEventListener('click', () => orderStore.updateQuantity(line.lineId, -1));

    const qtyText = document.createElement('span');
    qtyText.className = 'qty-val';
    qtyText.textContent = String(line.quantity);

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'mini-qty-btn';
    incBtn.textContent = '+';
    incBtn.setAttribute('aria-label', `Aumentar cantidad de ${line.name}`);
    incBtn.addEventListener('click', () => orderStore.updateQuantity(line.lineId, 1));

    actions.append(decBtn, qtyText, incBtn);
    controls.append(price, actions);
    row.append(info, controls);
    fragment.appendChild(row);
  }
  container.appendChild(fragment);
}

export interface OrderControllers {
  openTrayDrawer: (trigger: HTMLElement) => void;
}

export function initOrderCalendar(motion: MotionController): OrderControllers {
  // Inline order summary & smart calendar targets
  const inlineTrayList = document.getElementById('order-tray-list');
  const subtotalEl = document.getElementById('order-subtotal');
  const deliveryRowEl = document.getElementById('order-delivery-row');
  const deliveryFeeEl = document.getElementById('order-delivery-fee');
  const totalEl = document.getElementById('order-total');
  const depositRowEl = document.getElementById('order-deposit-row');
  const depositAmountEl = document.getElementById('order-deposit-amount');

  const leadNoticeEl = document.getElementById('calendar-lead-notice');
  const daysGrid = document.getElementById('calendar-days-grid');
  const slotsGrid = document.getElementById('calendar-slots-grid');
  const modePickupBtn = document.getElementById('mode-pickup-btn') as HTMLButtonElement | null;
  const modeDeliveryBtn = document.getElementById('mode-delivery-btn') as HTMLButtonElement | null;
  const addressGroup = document.getElementById('delivery-address-group');

  const nameInput = document.getElementById('order-customer-name') as HTMLInputElement | null;
  const phoneInput = document.getElementById('order-customer-phone') as HTMLInputElement | null;
  const addressInput = document.getElementById('order-delivery-address') as HTMLInputElement | null;
  const allergenInput = document.getElementById('order-allergen-note') as HTMLTextAreaElement | null;
  const formErrorEl = document.getElementById('order-form-error');
  const reviewBtn = document.getElementById('order-review-btn') as HTMLButtonElement | null;
  const directWaBtn = document.getElementById('order-direct-wa-btn') as HTMLButtonElement | null;

  // Slide-over Tray Drawer elements
  const trayDialog = document.getElementById('charola-drawer') as HTMLDialogElement | null;
  const trayCloseBtn = document.getElementById('tray-drawer-close') as HTMLButtonElement | null;
  const trayDrawerList = document.getElementById('tray-drawer-list');
  const trayDrawerSubtotal = document.getElementById('tray-drawer-subtotal');
  const trayDrawerLead = document.getElementById('tray-drawer-lead');
  const trayGoScheduleBtn = document.getElementById('tray-go-schedule-btn') as HTMLButtonElement | null;
  const trayClearBtn = document.getElementById('tray-clear-btn') as HTMLButtonElement | null;

  // Receipt Confirmation Dialog elements
  const receiptDialog = document.getElementById('receipt-dialog') as HTMLDialogElement | null;
  const receiptCloseBtn = document.getElementById('receipt-close-btn') as HTMLButtonElement | null;
  const receiptFolioEl = document.getElementById('receipt-folio');
  const receiptCustomerEl = document.getElementById('receipt-customer');
  const receiptScheduleEl = document.getElementById('receipt-schedule');
  const receiptModeEl = document.getElementById('receipt-mode');
  const receiptAllergensEl = document.getElementById('receipt-allergens');
  const receiptItemsEl = document.getElementById('receipt-items');
  const receiptSubtotalEl = document.getElementById('receipt-subtotal');
  const receiptDeliveryEl = document.getElementById('receipt-delivery');
  const receiptTotalEl = document.getElementById('receipt-total');
  const receiptDepositNoteEl = document.getElementById('receipt-deposit-note');
  const receiptDownloadBtn = document.getElementById('receipt-download-btn') as HTMLButtonElement | null;
  const receiptPrintBtn = document.getElementById('receipt-print-btn') as HTMLButtonElement | null;
  const receiptWaLink = document.getElementById('receipt-wa-link') as HTMLAnchorElement | null;

  let deliveryMode: DeliveryMode = 'pickup';
  let calendarDays: CalendarDayOption[] = [];
  let selectedDayKey = '';
  let selectedSlot = '';
  let lastReceiptText = '';
  let lastFolio = '';

  // Tray drawer state
  let releaseTrayTrap: (() => void) | null = null;
  let trayOpener: HTMLElement | null = null;

  const closeTrayDrawer = () => {
    if (!trayDialog || !trayDialog.open) return;
    trayDialog.close();
    releaseTrayTrap?.();
    releaseTrayTrap = null;
    motion.resumeScroll();
    trayOpener?.focus();
    trayOpener = null;
  };

  const openTrayDrawer = (trigger: HTMLElement) => {
    if (!trayDialog || trayDialog.open) return;
    trayOpener = trigger;
    motion.pauseScroll();
    trayDialog.showModal();
    releaseTrayTrap = trapFocusInContainer(trayDialog, closeTrayDrawer);
    const focusables = getFocusableElements(trayDialog);
    focusables[0]?.focus();
  };

  trayCloseBtn?.addEventListener('click', closeTrayDrawer);
  trayDialog?.addEventListener('click', (event) => {
    if (event.target === trayDialog) closeTrayDrawer();
  });
  trayDialog?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeTrayDrawer();
  });

  trayGoScheduleBtn?.addEventListener('click', () => {
    closeTrayDrawer();
    const target = document.getElementById('pedidos');
    if (target) motion.scrollToElement(target);
  });

  trayClearBtn?.addEventListener('click', () => {
    orderStore.clear();
  });

  // Receipt dialog state
  let releaseReceiptTrap: (() => void) | null = null;
  let receiptOpener: HTMLElement | null = null;

  const closeReceiptDialog = () => {
    if (!receiptDialog || !receiptDialog.open) return;
    receiptDialog.close();
    releaseReceiptTrap?.();
    releaseReceiptTrap = null;
    motion.resumeScroll();
    receiptOpener?.focus();
    receiptOpener = null;
  };

  const openReceiptDialog = (trigger: HTMLElement) => {
    if (!receiptDialog || receiptDialog.open) return;
    receiptOpener = trigger;
    motion.pauseScroll();
    receiptDialog.showModal();
    releaseReceiptTrap = trapFocusInContainer(receiptDialog, closeReceiptDialog);
    const focusables = getFocusableElements(receiptDialog);
    focusables[0]?.focus();
  };

  receiptCloseBtn?.addEventListener('click', closeReceiptDialog);
  receiptDialog?.addEventListener('click', (event) => {
    if (event.target === receiptDialog) closeReceiptDialog();
  });
  receiptDialog?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeReceiptDialog();
  });

  const renderSlotsForSelectedDay = () => {
    if (!slotsGrid) return;
    slotsGrid.replaceChildren();
    const activeDay = calendarDays.find((d) => d.isoKey === selectedDayKey && d.enabled);
    if (!activeDay) return;

    if (!activeDay.slots.includes(selectedSlot)) {
      selectedSlot = activeDay.slots[0] ?? '';
    }

    const fragment = document.createDocumentFragment();
    activeDay.slots.forEach((slot) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-chip';
      btn.textContent = `${slot} h`;
      btn.setAttribute('aria-pressed', slot === selectedSlot ? 'true' : 'false');
      btn.addEventListener('click', () => {
        selectedSlot = slot;
        slotsGrid.querySelectorAll<HTMLButtonElement>('.slot-chip').forEach((chip) => {
          chip.setAttribute('aria-pressed', chip === btn ? 'true' : 'false');
        });
      });
      fragment.appendChild(btn);
    });
    slotsGrid.appendChild(fragment);
  };

  const refreshCalendar = () => {
    const leadHours = orderStore.getRequiredLeadHours();
    calendarDays = buildCalendarDays(leadHours, new Date());

    const currentValid = calendarDays.find((d) => d.isoKey === selectedDayKey && d.enabled);
    const firstValid = calendarDays.find((d) => d.enabled);
    selectedDayKey = currentValid ? currentValid.isoKey : firstValid?.isoKey ?? '';

    if (leadNoticeEl) {
      leadNoticeEl.textContent = leadTimeExplanation(leadHours, firstValid);
      leadNoticeEl.dataset.urgent = String(leadHours >= 48);
    }

    if (daysGrid) {
      daysGrid.replaceChildren();
      const fragment = document.createDocumentFragment();
      calendarDays.forEach((day) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'day-tile';
        btn.disabled = !day.enabled;
        btn.setAttribute('aria-pressed', day.isoKey === selectedDayKey && day.enabled ? 'true' : 'false');
        btn.setAttribute(
          'aria-label',
          day.enabled
            ? `${day.fullLabel}, disponible`
            : `${day.fullLabel}, no disponible (${day.disabledReason})`
        );

        const wd = document.createElement('span');
        wd.className = 'day-weekday';
        wd.textContent = day.weekdayShort;

        const num = document.createElement('span');
        num.className = 'day-number';
        num.textContent = day.dayNum;

        const sub = document.createElement('span');
        sub.className = 'day-sub';
        sub.textContent = day.disabledReason;

        btn.append(wd, num, sub);
        if (day.enabled) {
          btn.addEventListener('click', () => {
            selectedDayKey = day.isoKey;
            daysGrid.querySelectorAll<HTMLButtonElement>('.day-tile').forEach((tile) => {
              tile.setAttribute('aria-pressed', tile === btn ? 'true' : 'false');
            });
            renderSlotsForSelectedDay();
          });
        }
        fragment.appendChild(btn);
      });
      daysGrid.appendChild(fragment);
    }

    renderSlotsForSelectedDay();
  };

  const syncTotals = () => {
    const subtotal = orderStore.getSubtotalMxn();
    const deliveryFee = deliveryMode === 'delivery' && subtotal > 0 ? DELIVERY_FEE_MXN : 0;
    const total = subtotal + deliveryFee;
    const needsDeposit = subtotal > 0 && orderStore.hasCustomOrLargeOrder();
    const deposit = Math.round(total * 0.5);

    if (subtotalEl) subtotalEl.textContent = formatMxn(subtotal);
    if (deliveryRowEl) deliveryRowEl.hidden = deliveryMode !== 'delivery';
    if (deliveryFeeEl) deliveryFeeEl.textContent = formatMxn(deliveryFee);
    if (totalEl) totalEl.textContent = formatMxn(total);
    if (depositRowEl) depositRowEl.hidden = !needsDeposit;
    if (depositAmountEl) depositAmountEl.textContent = formatMxn(deposit);

    if (trayDrawerSubtotal) trayDrawerSubtotal.textContent = formatMxn(subtotal);
    if (trayDrawerLead) {
      const lead = orderStore.getRequiredLeadHours();
      trayDrawerLead.textContent =
        lead === 0 ? 'Listo mismo día (según horario)' : `Anticipación mínima: ${lead} h`;
    }
    if (trayClearBtn) {
      trayClearBtn.disabled = orderStore.getTotalCount() === 0;
    }
  };

  const setDeliveryMode = (mode: DeliveryMode) => {
    deliveryMode = mode;
    modePickupBtn?.setAttribute('aria-pressed', mode === 'pickup' ? 'true' : 'false');
    modeDeliveryBtn?.setAttribute('aria-pressed', mode === 'delivery' ? 'true' : 'false');
    if (addressGroup) addressGroup.hidden = mode !== 'delivery';
    syncTotals();
  };

  modePickupBtn?.addEventListener('click', () => setDeliveryMode('pickup'));
  modeDeliveryBtn?.addEventListener('click', () => setDeliveryMode('delivery'));

  const buildOrderPayload = () => {
    const items = orderStore.getItems();
    if (items.length === 0) {
      return {
        error: 'Agrega al menos una pieza de la vitrina o un pastel a medida antes de generar tu pedido.',
      };
    }

    const customerName = nameInput?.value.trim() ?? '';
    if (!customerName) {
      nameInput?.focus();
      return { error: 'Escribe tu nombre para registrar el pedido.' };
    }

    const address = addressInput?.value.trim() ?? '';
    if (deliveryMode === 'delivery' && !address) {
      addressInput?.focus();
      return { error: 'Indica la dirección y referencias para la entrega refrigerada.' };
    }

    const activeDay = calendarDays.find((d) => d.isoKey === selectedDayKey && d.enabled);
    if (!activeDay || !selectedSlot) {
      return { error: 'Selecciona una fecha y horario disponible en el calendario.' };
    }

    const phone = phoneInput?.value.trim() ?? '';
    const allergens = allergenInput?.value.trim() || 'Sin restricciones adicionales declaradas.';
    const subtotal = orderStore.getSubtotalMxn();
    const deliveryFee = deliveryMode === 'delivery' ? DELIVERY_FEE_MXN : 0;
    const total = subtotal + deliveryFee;
    const needsDeposit = orderStore.hasCustomOrLargeOrder();
    const deposit = Math.round(total * 0.5);
    const folio = `DD-${String(new Date().getDate()).padStart(2, '0')}${String(
      new Date().getMonth() + 1
    ).padStart(2, '0')}-${Math.floor(100 + Math.random() * 899)}`;

    const modeLabel =
      deliveryMode === 'pickup'
        ? 'Recoger en obrador (Calle Abasolo 48, Col. Universal)'
        : `Entrega refrigerada a domicilio (${address})`;

    const linesText = items
      .map(
        (item) =>
          `- ${item.quantity}x ${item.name} (${formatMxn(item.unitPriceMxn * item.quantity)})\n  ${item.summary}`
      )
      .join('\n');

    const receiptText = [
      'DULCE DETALLE — OBRADOR DE PASTELERÍA',
      `Folio de pedido: ${folio}`,
      '----------------------------------------',
      `Cliente: ${customerName}${phone ? ` · Tel: ${phone}` : ''}`,
      `Fecha y horario: ${activeDay.fullLabel} a las ${selectedSlot} h`,
      `Modalidad: ${modeLabel}`,
      `Nota de alérgenos / indicaciones: ${allergens}`,
      '----------------------------------------',
      'DETALLE DEL PEDIDO:',
      linesText,
      '----------------------------------------',
      `Subtotal: ${formatMxn(subtotal)}`,
      ...(deliveryFee > 0 ? [`Entrega refrigerada: ${formatMxn(deliveryFee)}`] : []),
      `Total estimado: ${formatMxn(total)}`,
      ...(needsDeposit ? [`Anticipo del 50% para confirmar horno: ${formatMxn(deposit)}`] : []),
      '----------------------------------------',
      'WhatsApp del obrador: 756 117 0294',
      'Horario: Mar–Sáb 09:30–19:30 · Dom 10:00–16:00 · Lun cerrado',
    ].join('\n');

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Hola Dulce Detalle, quiero confirmar mi pedido (${folio}):\n\n${receiptText}`
    )}`;

    return {
      error: '',
      folio,
      customerName,
      phone,
      scheduleLabel: `${activeDay.fullLabel} · ${selectedSlot} h`,
      modeLabel,
      allergens,
      items,
      subtotal,
      deliveryFee,
      total,
      needsDeposit,
      deposit,
      receiptText,
      waUrl,
    };
  };

  reviewBtn?.addEventListener('click', () => {
    const payload = buildOrderPayload();
    if (payload.error || !payload.folio) {
      if (formErrorEl) formErrorEl.textContent = payload.error;
      return;
    }

    if (formErrorEl) formErrorEl.textContent = '';
    lastReceiptText = payload.receiptText;
    lastFolio = payload.folio;

    if (receiptFolioEl) receiptFolioEl.textContent = payload.folio;
    if (receiptCustomerEl) {
      receiptCustomerEl.textContent = payload.phone
        ? `${payload.customerName} (${payload.phone})`
        : payload.customerName;
    }
    if (receiptScheduleEl) receiptScheduleEl.textContent = payload.scheduleLabel;
    if (receiptModeEl) receiptModeEl.textContent = payload.modeLabel;
    if (receiptAllergensEl) receiptAllergensEl.textContent = payload.allergens;

    if (receiptItemsEl) {
      receiptItemsEl.replaceChildren();
      payload.items.forEach((item) => {
        const line = document.createElement('div');
        line.className = 'receipt-item-line';

        const left = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = `${item.quantity} × ${item.name}`;
        const small = document.createElement('div');
        small.className = 'tray-row-meta';
        small.textContent = item.summary;
        left.append(strong, small);

        const right = document.createElement('span');
        right.className = 'spec-mono';
        right.textContent = formatMxn(item.unitPriceMxn * item.quantity);

        line.append(left, right);
        receiptItemsEl.appendChild(line);
      });
    }

    if (receiptSubtotalEl) receiptSubtotalEl.textContent = formatMxn(payload.subtotal);
    if (receiptDeliveryEl) {
      receiptDeliveryEl.textContent =
        payload.deliveryFee > 0 ? formatMxn(payload.deliveryFee) : 'Sin costo';
    }
    if (receiptTotalEl) receiptTotalEl.textContent = formatMxn(payload.total);
    if (receiptDepositNoteEl) {
      receiptDepositNoteEl.textContent = payload.needsDeposit
        ? `Este pedido requiere anticipo del 50 % (${formatMxn(payload.deposit)}) al confirmar por WhatsApp para apartar espacio en horno.`
        : 'Pago contra entrega o al recoger en el obrador.';
    }
    if (receiptWaLink) {
      receiptWaLink.href = payload.waUrl;
    }

    openReceiptDialog(reviewBtn);
  });

  directWaBtn?.addEventListener('click', () => {
    const payload = buildOrderPayload();
    if (payload.error || !payload.waUrl) {
      if (formErrorEl) formErrorEl.textContent = payload.error;
      return;
    }
    if (formErrorEl) formErrorEl.textContent = '';
    window.open(payload.waUrl, '_blank', 'noopener,noreferrer');
  });

  receiptDownloadBtn?.addEventListener('click', () => {
    if (!lastReceiptText) return;
    const blob = new Blob([lastReceiptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `comprobante-${lastFolio.toLowerCase()}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });

  receiptPrintBtn?.addEventListener('click', () => {
    window.print();
  });

  // Subscribe to orderStore to keep inline tray, slide-over drawer, totals, and oven lead calendar in sync
  orderStore.subscribe((items) => {
    if (inlineTrayList) renderOrderLineRows(inlineTrayList, items);
    if (trayDrawerList) renderOrderLineRows(trayDrawerList, items);
    syncTotals();
    refreshCalendar();
  });

  setDeliveryMode('pickup');

  return { openTrayDrawer };
}
