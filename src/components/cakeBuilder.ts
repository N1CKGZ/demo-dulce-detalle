import {
  CAKE_FILLINGS,
  CAKE_FROSTINGS,
  CAKE_SIZES,
  CAKE_SPONGES,
  DEDICATION_PRESETS,
  formatMxn,
  type CakeFillingOption,
  type CakeFrostingOption,
  type CakeSizeOption,
  type CakeSpongeOption,
} from '../data/patisserie';
import { orderStore } from '../state/orderStore';

const MAX_DEDICATION_CHARS = 36;

interface BuilderState {
  size: CakeSizeOption;
  sponge: CakeSpongeOption;
  filling: CakeFillingOption;
  frosting: CakeFrostingOption;
  dedication: string;
}

function splitDedicationLines(text: string): [string, string] {
  const clean = text.trim();
  if (!clean) return ['Dulce Detalle', ''];
  if (clean.length <= 18) return [clean, ''];
  const words = clean.split(/\s+/);
  let line1 = '';
  let line2 = '';
  for (const word of words) {
    if ((line1 + ' ' + word).trim().length <= 18 && !line2) {
      line1 = (line1 + ' ' + word).trim();
    } else {
      line2 = (line2 + ' ' + word).trim();
    }
  }
  return [line1 || clean.slice(0, 18), line2];
}

export function initCakeBuilder(): void {
  const sizeContainer = document.getElementById('builder-sizes');
  const spongeContainer = document.getElementById('builder-sponges');
  const fillingContainer = document.getElementById('builder-fillings');
  const frostingContainer = document.getElementById('builder-frostings');
  const dedicationInput = document.getElementById('builder-dedication') as HTMLInputElement | null;
  const charCountEl = document.getElementById('builder-char-count');
  const presetContainer = document.getElementById('builder-presets');
  const addCustomBtn = document.getElementById('builder-add-btn') as HTMLButtonElement | null;
  const feedbackEl = document.getElementById('builder-feedback');

  // Preview DOM targets
  const svgSurface = document.getElementById('cake-svg-surface');
  const svgRim = document.getElementById('cake-svg-rim');
  const svgPiping = document.getElementById('cake-svg-piping');
  const svgInnerTier = document.getElementById('cake-svg-tier2');
  const svgRibbon = document.getElementById('cake-svg-ribbon');
  const svgLine1 = document.getElementById('cake-svg-line1');
  const svgLine2 = document.getElementById('cake-svg-line2');
  const tierBadge = document.getElementById('preview-tier-badge');

  const swatchSponge = document.getElementById('preview-swatch-sponge');
  const swatchFilling = document.getElementById('preview-swatch-filling');
  const swatchFrosting = document.getElementById('preview-swatch-frosting');
  const labelSponge = document.getElementById('preview-label-sponge');
  const labelFilling = document.getElementById('preview-label-filling');
  const labelFrosting = document.getElementById('preview-label-frosting');

  const specDiameter = document.getElementById('preview-spec-diameter');
  const specWeight = document.getElementById('preview-spec-weight');
  const specLead = document.getElementById('preview-spec-lead');
  const specGuests = document.getElementById('preview-spec-guests');
  const priceTotalEl = document.getElementById('preview-price-total');

  if (!sizeContainer || !spongeContainer || !fillingContainer || !frostingContainer) return;

  const state: BuilderState = {
    size: CAKE_SIZES[1], // Default 12-15 personas (18 cm)
    sponge: CAKE_SPONGES[0],
    filling: CAKE_FILLINGS[0],
    frosting: CAKE_FROSTINGS[0],
    dedication: 'Feliz cumpleaños, Sofía',
  };

  const sizeButtons = new Map<string, HTMLButtonElement>();
  const spongeButtons = new Map<string, HTMLButtonElement>();
  const fillingButtons = new Map<string, HTMLButtonElement>();
  const frostingButtons = new Map<string, HTMLButtonElement>();

  const computeTotalMxn = (): number =>
    state.size.basePriceMxn +
    state.sponge.priceDeltaMxn +
    state.filling.priceDeltaMxn +
    state.frosting.priceDeltaMxn;

  const syncPreview = () => {
    // Update pressed states surgically
    sizeButtons.forEach((btn, id) => {
      btn.setAttribute('aria-pressed', id === state.size.id ? 'true' : 'false');
    });
    spongeButtons.forEach((btn, id) => {
      btn.setAttribute('aria-pressed', id === state.sponge.id ? 'true' : 'false');
    });
    fillingButtons.forEach((btn, id) => {
      btn.setAttribute('aria-pressed', id === state.filling.id ? 'true' : 'false');
    });
    frostingButtons.forEach((btn, id) => {
      btn.setAttribute('aria-pressed', id === state.frosting.id ? 'true' : 'false');
    });

    // Update SVG editorial cake preview
    svgSurface?.setAttribute('fill', state.frosting.surfaceHex);
    svgRim?.setAttribute('fill', state.frosting.rimHex);
    svgPiping?.setAttribute('stroke', state.frosting.rimHex);
    svgRibbon?.setAttribute('stroke', state.frosting.ribbonHex);
    svgLine1?.setAttribute('fill', state.frosting.scriptHex);
    svgLine2?.setAttribute('fill', state.frosting.scriptHex);

    if (svgInnerTier) {
      svgInnerTier.style.opacity = state.size.tiers === 2 ? '1' : '0';
      svgInnerTier.setAttribute('fill', state.frosting.surfaceHex);
      svgInnerTier.setAttribute('stroke', state.frosting.rimHex);
    }

    if (tierBadge) {
      tierBadge.hidden = state.size.tiers !== 2;
    }

    const [line1, line2] = splitDedicationLines(state.dedication);
    if (svgLine1) {
      svgLine1.textContent = line1;
      svgLine1.setAttribute('y', line2 ? '132' : '142');
    }
    if (svgLine2) {
      svgLine2.textContent = line2;
      svgLine2.setAttribute('y', '151');
    }

    if (swatchSponge) swatchSponge.style.backgroundColor = state.sponge.swatchHex;
    if (swatchFilling) swatchFilling.style.backgroundColor = state.filling.swatchHex;
    if (swatchFrosting) swatchFrosting.style.backgroundColor = state.frosting.surfaceHex;
    if (labelSponge) labelSponge.textContent = state.sponge.name;
    if (labelFilling) labelFilling.textContent = state.filling.name;
    if (labelFrosting) labelFrosting.textContent = state.frosting.name;

    if (specGuests) specGuests.textContent = state.size.guestsLabel;
    if (specDiameter) specDiameter.textContent = state.size.diameterLabel;
    if (specWeight) specWeight.textContent = state.size.approxWeightKg;
    if (specLead) specLead.textContent = `${state.size.leadHours} h mínimo`;
    if (priceTotalEl) priceTotalEl.textContent = formatMxn(computeTotalMxn());
    if (charCountEl) {
      charCountEl.textContent = `${state.dedication.length}/${MAX_DEDICATION_CHARS}`;
    }
  };

  // Mount size option buttons once
  CAKE_SIZES.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-card';
    btn.dataset.sizeId = opt.id;

    const head = document.createElement('span');
    head.className = 'choice-head';

    const title = document.createElement('span');
    title.className = 'choice-title';
    title.textContent = opt.guestsLabel;

    const meta = document.createElement('span');
    meta.className = 'choice-meta';
    meta.textContent = formatMxn(opt.basePriceMxn);

    head.append(title, meta);

    const note = document.createElement('span');
    note.className = 'choice-note';
    note.textContent = `${opt.diameterLabel} · ~${opt.approxWeightKg} · ${opt.leadNote}`;

    btn.append(head, note);
    btn.addEventListener('click', () => {
      state.size = opt;
      syncPreview();
    });
    sizeContainer.appendChild(btn);
    sizeButtons.set(opt.id, btn);
  });

  // Mount sponge buttons once
  CAKE_SPONGES.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-card';

    const head = document.createElement('span');
    head.className = 'choice-head';

    const title = document.createElement('span');
    title.className = 'choice-title';

    const swatch = document.createElement('span');
    swatch.className = 'choice-swatch';
    swatch.style.backgroundColor = opt.swatchHex;
    swatch.setAttribute('aria-hidden', 'true');

    title.append(swatch, document.createTextNode(opt.name));

    const meta = document.createElement('span');
    meta.className = 'choice-meta';
    meta.textContent = opt.priceDeltaMxn === 0 ? 'Base' : `+$${opt.priceDeltaMxn}`;

    head.append(title, meta);

    const note = document.createElement('span');
    note.className = 'choice-note';
    note.textContent = opt.note;

    btn.append(head, note);
    btn.addEventListener('click', () => {
      state.sponge = opt;
      syncPreview();
    });
    spongeContainer.appendChild(btn);
    spongeButtons.set(opt.id, btn);
  });

  // Mount filling buttons once
  CAKE_FILLINGS.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-card';

    const head = document.createElement('span');
    head.className = 'choice-head';

    const title = document.createElement('span');
    title.className = 'choice-title';

    const swatch = document.createElement('span');
    swatch.className = 'choice-swatch';
    swatch.style.backgroundColor = opt.swatchHex;
    swatch.setAttribute('aria-hidden', 'true');

    title.append(swatch, document.createTextNode(opt.name));

    const meta = document.createElement('span');
    meta.className = 'choice-meta';
    meta.textContent = opt.priceDeltaMxn === 0 ? 'Base' : `+$${opt.priceDeltaMxn}`;

    head.append(title, meta);

    const note = document.createElement('span');
    note.className = 'choice-note';
    note.textContent = opt.note;

    btn.append(head, note);
    btn.addEventListener('click', () => {
      state.filling = opt;
      syncPreview();
    });
    fillingContainer.appendChild(btn);
    fillingButtons.set(opt.id, btn);
  });

  // Mount frosting buttons once
  CAKE_FROSTINGS.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-card';

    const head = document.createElement('span');
    head.className = 'choice-head';

    const title = document.createElement('span');
    title.className = 'choice-title';

    const swatch = document.createElement('span');
    swatch.className = 'choice-swatch';
    swatch.style.backgroundColor = opt.surfaceHex;
    swatch.setAttribute('aria-hidden', 'true');

    title.append(swatch, document.createTextNode(opt.name));

    const meta = document.createElement('span');
    meta.className = 'choice-meta';
    meta.textContent = opt.priceDeltaMxn === 0 ? 'Base' : `+$${opt.priceDeltaMxn}`;

    head.append(title, meta);

    const note = document.createElement('span');
    note.className = 'choice-note';
    note.textContent = opt.note;

    btn.append(head, note);
    btn.addEventListener('click', () => {
      state.frosting = opt;
      syncPreview();
    });
    frostingContainer.appendChild(btn);
    frostingButtons.set(opt.id, btn);
  });

  // Dedication live input & quick presets
  if (dedicationInput) {
    dedicationInput.value = state.dedication;
    dedicationInput.addEventListener('input', () => {
      state.dedication = dedicationInput.value.slice(0, MAX_DEDICATION_CHARS);
      if (dedicationInput.value !== state.dedication) {
        dedicationInput.value = state.dedication;
      }
      syncPreview();
    });
  }

  if (presetContainer) {
    DEDICATION_PRESETS.forEach((phrase) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'preset-chip';
      chip.textContent = phrase;
      chip.addEventListener('click', () => {
        state.dedication = phrase.slice(0, MAX_DEDICATION_CHARS);
        if (dedicationInput) {
          dedicationInput.value = state.dedication;
        }
        syncPreview();
      });
      presetContainer.appendChild(chip);
    });
  }

  addCustomBtn?.addEventListener('click', () => {
    const unitPrice = computeTotalMxn();
    orderStore.addCustomCake(
      {
        sizeId: state.size.id,
        guestsLabel: state.size.guestsLabel,
        diameterLabel: state.size.diameterLabel,
        approxWeightKg: state.size.approxWeightKg,
        tiers: state.size.tiers,
        spongeName: state.sponge.name,
        fillingName: state.filling.name,
        frostingName: state.frosting.name,
        dedication: state.dedication.trim(),
      },
      unitPrice,
      state.size.leadHours
    );

    if (feedbackEl) {
      feedbackEl.textContent = `Pastel (${state.size.guestsLabel}, ${state.size.diameterLabel}) agregado a tu charola. El calendario de horno ajustó la fecha más próxima a ${state.size.leadHours} h.`;
    }
  });

  syncPreview();
}
