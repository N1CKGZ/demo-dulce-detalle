(function (root) {
  'use strict';

  // Respaldo validado 100 % idéntico a cliente.json
  const CLIENTE_FALLBACK = {
    slug: 'demo-dulce-detalle',
    modo_demo: true,
    banner_demo: 'Sitio de muestra · ¿Quieres una página así para tu negocio por $399?',
    url_publica: 'https://n1ckgz.github.io/demo-dulce-detalle/',
    nombre: 'Dulce Detalle Repostería',
    giro: 'Repostería artesanal y postres',
    eslogan: 'Postres hechos en casa para celebrar cualquier momento.',
    whatsapp_10_digitos: '7561170294',
    direccion: 'Col. Universal, Chilpancingo, Gro. (Entregas en punto medio y domicilio)',
    google_maps_url: 'https://maps.google.com/?q=Chilpancingo+Guerrero',
    zona_horaria: 'America/Mexico_City',
    horarios: [
      {
        dias: [1, 2, 3, 4, 5, 6],
        apertura: '09:00',
        cierre: '19:00',
        texto: 'Lun a Sáb: 9:00 AM - 7:00 PM'
      },
      {
        dias: [0],
        apertura: '10:00',
        cierre: '15:00',
        texto: 'Domingo: 10:00 AM - 3:00 PM'
      }
    ],
    estilo: {
      tema: 'claro-pastel',
      primario: '#BE185D',
      fondo: '#FFFBF7',
      texto: '#27272A'
    },
    funciones: {
      carrito_whatsapp: true,
      texto_boton_pedido: 'Cotizar / Pedir por WhatsApp'
    },
    catalogo: [
      {
        categoria: 'Pasteles',
        nombre: 'Pastel Tres Leches (10 personas)',
        descripcion: 'Bizcocho de vainilla con relleno de durazno o fresa.',
        precio: 320,
        imagen: null
      },
      {
        categoria: 'Pasteles',
        nombre: 'Mini Pastel Bento',
        descripcion: 'Ideal para regalar (2 a 4 personas), decorado con frase corta.',
        precio: 160,
        imagen: null
      },
      {
        categoria: 'Postres Individuales',
        nombre: 'Rebanada de Cheesecake de Zarzamora',
        descripcion: 'Base de galleta dorada con mermelada casera.',
        precio: 65,
        imagen: null
      },
      {
        categoria: 'Postres Individuales',
        nombre: 'Flan Napolitano Individual',
        descripcion: 'Receta tradicional con caramelo suave.',
        precio: 45,
        imagen: null
      },
      {
        categoria: 'Cajas de Regalo',
        nombre: 'Caja de 6 Cupcakes Decorados',
        descripcion: 'Vainilla o chocolate con betún de queso crema.',
        precio: 180,
        imagen: null
      },
      {
        categoria: 'Cajas de Regalo',
        nombre: 'Caja de 6 Fresas con Chocolate',
        descripcion: 'Cubiertas con chocolate semiamargo y blanco en empaque de regalo.',
        precio: 150,
        imagen: null
      }
    ]
  };

  const DAY_ABBR = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const DAY_FULL = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const DELIVERY_MODES = ['Punto medio', 'Domicilio'];

  // Variantes literales extraídas exclusivamente de cliente.json
  const ITEM_VARIANTS = {
    0: {
      label: 'Relleno',
      options: ['Durazno', 'Fresa']
    },
    4: {
      label: 'Sabor',
      options: ['Vainilla', 'Chocolate']
    }
  };

  // Badges informativos literales derivados de cliente.json
  const ITEM_LITERAL_BADGES = {
    0: '10 personas',
    1: '2 a 4 personas',
    2: 'Porción individual',
    3: 'Porción individual',
    4: 'Caja de 6',
    5: 'Empaque de regalo'
  };

  // Escenarios reales del Armador por Ocasión / Porciones (100 % contra cliente.json)
  const OCCASION_PRESETS = [
    {
      id: 'antojo',
      title: 'Antojo individual',
      subtitle: 'Dos porciones individuales clásicas para disfrutar sin exceso.',
      portionsBadge: 'Porción individual',
      items: [
        { index: 3, qty: 1 },
        { index: 2, qty: 1 }
      ]
    },
    {
      id: 'detalle',
      title: 'Detalle para 2 a 4 personas',
      subtitle: 'Mini Pastel Bento con dedicatoria + Fresas en empaque de regalo.',
      portionsBadge: '2 a 4 personas',
      items: [
        { index: 1, qty: 1 },
        { index: 5, qty: 1 }
      ]
    },
    {
      id: 'celebracion',
      title: 'Celebración 10 personas',
      subtitle: 'Pastel Tres Leches (10 personas) + Caja de 6 Cupcakes Decorados.',
      portionsBadge: '10 personas',
      items: [
        { index: 0, qty: 1 },
        { index: 4, qty: 1 }
      ]
    }
  ];

  function parseMinutes(hhmm) {
    if (!hhmm || typeof hhmm !== 'string' || !hhmm.includes(':')) return null;
    const [hours, minutes] = hhmm.split(':').map(Number);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
    return hours * 60 + minutes;
  }

  function formatMinutesToHHMM(totalMinutes) {
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function getMexicoCityTimeParts(date = new Date(), timeZone = 'America/Mexico_City') {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(date);

    const map = {};
    for (const part of parts) {
      map[part.type] = part.value;
    }
    const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const day = dayMap[map.weekday];
    const hour = Number(map.hour) % 24;
    const minute = Number(map.minute);

    return {
      day,
      hour,
      minute,
      minutesOfDay: hour * 60 + minute,
      formattedTime: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
    };
  }

  function findScheduleForDay(horarios, day) {
    return (horarios || []).find((h) => Array.isArray(h.dias) && h.dias.includes(day)) || null;
  }

  function getTimeSlotsForDay(horarios, day) {
    const sched = findScheduleForDay(horarios, day);
    if (!sched || sched.apertura == null || sched.cierre == null) return [];
    const openMin = parseMinutes(sched.apertura);
    const closeMin = parseMinutes(sched.cierre);
    if (openMin === null || closeMin === null || closeMin < openMin) return [];
    const slots = [];
    for (let m = openMin; m <= closeMin; m += 30) {
      slots.push(formatMinutesToHHMM(m));
    }
    return slots;
  }

  function validateScheduleSelection(horarios, day, timeStr) {
    const dayIdx = Number(day);
    const sched = findScheduleForDay(horarios, dayIdx);
    if (!sched || sched.apertura == null || sched.cierre == null) {
      return {
        valid: false,
        dayName: DAY_FULL[dayIdx] || 'Día',
        reason: 'Día sin horario disponible'
      };
    }
    const openMin = parseMinutes(sched.apertura);
    const closeMin = parseMinutes(sched.cierre);
    const pickedMin = parseMinutes(timeStr);
    if (pickedMin === null || openMin === null || closeMin === null) {
      return {
        valid: false,
        dayName: DAY_FULL[dayIdx] || 'Día',
        reason: 'Horario inválido'
      };
    }
    const valid = pickedMin >= openMin && pickedMin <= closeMin;
    return {
      valid,
      dayName: DAY_FULL[dayIdx],
      apertura: sched.apertura,
      cierre: sched.cierre,
      reason: valid ? 'Horario disponible' : `Disponible de ${sched.apertura} a ${sched.cierre}`
    };
  }

  function evaluateEditorialStatus(horarios, date = new Date(), timeZone = 'America/Mexico_City') {
    const current = getMexicoCityTimeParts(date, timeZone);
    const todaySchedule = findScheduleForDay(horarios, current.day);

    if (todaySchedule && todaySchedule.apertura != null && todaySchedule.cierre != null) {
      const openMin = parseMinutes(todaySchedule.apertura);
      const closeMin = parseMinutes(todaySchedule.cierre);

      if (openMin !== null && closeMin !== null) {
        const isOpen =
          todaySchedule.cierre === '23:59'
            ? current.minutesOfDay >= openMin && current.minutesOfDay <= closeMin
            : current.minutesOfDay >= openMin && current.minutesOfDay < closeMin;

        if (isOpen) {
          return {
            isOpen: true,
            statusText: `Horneando pedidos · Cierra ${todaySchedule.cierre}`,
            formattedTime: current.formattedTime,
            day: current.day
          };
        }

        if (current.minutesOfDay < openMin) {
          return {
            isOpen: false,
            statusText: `Cocina en reposo · Abre ${todaySchedule.apertura}`,
            formattedTime: current.formattedTime,
            day: current.day
          };
        }
      }
    }

    for (let offset = 1; offset <= 7; offset += 1) {
      const nextDay = (current.day + offset) % 7;
      const nextSchedule = findScheduleForDay(horarios, nextDay);
      if (nextSchedule && nextSchedule.apertura != null) {
        return {
          isOpen: false,
          statusText: `Cocina en reposo · Abre ${DAY_ABBR[nextDay]} ${nextSchedule.apertura}`,
          formattedTime: current.formattedTime,
          day: current.day
        };
      }
    }

    return {
      isOpen: false,
      statusText: 'Cocina en reposo',
      formattedTime: current.formattedTime,
      day: current.day
    };
  }

  function formatMXN(amount) {
    return `$${Number(amount).toLocaleString('es-MX')} MXN`;
  }

  function normalizeDeliveryMode(mode) {
    return DELIVERY_MODES.includes(mode) ? mode : DELIVERY_MODES[0];
  }

  function normalizeDedication(text) {
    return String(text || '').replace(/\s+/g, ' ').trim().slice(0, 45);
  }

  function makeCartKey(index, variant = '') {
    return variant ? `${index}::${variant}` : `${index}`;
  }

  function parseCartKey(key) {
    const raw = String(key);
    const sep = raw.indexOf('::');
    if (sep === -1) {
      return { index: Number(raw), variant: '' };
    }
    return {
      index: Number(raw.slice(0, sep)),
      variant: raw.slice(sep + 2)
    };
  }

  function buildWhatsAppBaseUrl(whatsapp10Digits) {
    const cleanDigits = String(whatsapp10Digits || '').replace(/\D/g, '').slice(-10);
    return `https://wa.me/52${cleanDigits}`;
  }

  function buildOrderWhatsAppUrl(cliente, cartEntries, notes = '', studio = {}) {
    const base = buildWhatsAppBaseUrl(cliente.whatsapp_10_digitos);
    const deliveryMode = normalizeDeliveryMode(studio.deliveryMode);
    const dedication = normalizeDedication(studio.dedication);
    const scheduleDay = studio.scheduleDay != null ? Number(studio.scheduleDay) : null;
    const scheduleTime = studio.scheduleTime ? String(studio.scheduleTime).trim() : '';

    if (!cartEntries || cartEntries.length === 0) {
      const quickLines = [`Hola, me gustaría cotizar un pedido en *${cliente.nombre}*.`];
      quickLines.push(`Modalidad de entrega: ${deliveryMode}`);
      if (scheduleDay !== null && DAY_FULL[scheduleDay] && scheduleTime) {
        quickLines.push(`Horario deseado: ${DAY_FULL[scheduleDay]} a las ${scheduleTime} hrs`);
      }
      if (dedication) {
        quickLines.push(`Dedicatoria para el pedido: "${dedication}"`);
      }
      return `${base}?text=${encodeURIComponent(quickLines.join('\n'))}`;
    }

    const lines = [`Hola, me gustaría cotizar / pedir en *${cliente.nombre}*:`];
    let total = 0;

    for (const entry of cartEntries) {
      const subtotal = entry.precio * entry.qty;
      total += subtotal;
      const variantLabel = entry.variant ? ` [${entry.variant}]` : '';
      lines.push(
        `• ${entry.qty}x ${entry.nombre}${variantLabel} (${formatMXN(entry.precio)} c/u) = ${formatMXN(subtotal)}`
      );
    }

    lines.push('');
    lines.push(`Modalidad de entrega: ${deliveryMode}`);
    if (scheduleDay !== null && DAY_FULL[scheduleDay] && scheduleTime) {
      lines.push(`Día y horario deseado: ${DAY_FULL[scheduleDay]} · ${scheduleTime} hrs`);
    }
    if (dedication) {
      lines.push(`Dedicatoria para el pedido: "${dedication}"`);
    }

    const trimmedNotes = String(notes || '').trim();
    if (trimmedNotes) {
      lines.push(`Notas: ${trimmedNotes}`);
    }

    lines.push('');
    lines.push(`*Total estimado: ${formatMXN(total)}*`);

    return `${base}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function computeOccasionTotal(cliente, preset, selectedVariants = {}) {
    let total = 0;
    const resolvedItems = [];
    for (const entry of preset.items) {
      const prod = cliente.catalogo[entry.index];
      if (!prod) continue;
      const variantSpec = ITEM_VARIANTS[entry.index];
      const variant = variantSpec
        ? (selectedVariants[entry.index] && variantSpec.options.includes(selectedVariants[entry.index])
            ? selectedVariants[entry.index]
            : variantSpec.options[0])
        : '';
      const subtotal = prod.precio * entry.qty;
      total += subtotal;
      resolvedItems.push({
        index: entry.index,
        qty: entry.qty,
        nombre: prod.nombre,
        precio: prod.precio,
        variant,
        subtotal
      });
    }
    return { total, items: resolvedItems };
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function wrapBentoText(text) {
    const clean = normalizeDedication(text);
    if (!clean) return ['Tu frase aquí'];
    if (clean.length <= 20) return [clean];
    const words = clean.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length <= 20 || !current) {
        current = candidate;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    if (lines.length > 2) {
      return [lines[0], lines.slice(1).join(' ').slice(0, 22)];
    }
    return lines;
  }

  function getCategoryLineIconSvg(category) {
    switch (category) {
      case 'Pasteles':
        return `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 19h16M5 19v-5a2 2 0 012-2h10a2 2 0 012 2v5M7 12V9a2 2 0 012-2h6a2 2 0 012 2v3"/></svg>`;
      case 'Postres Individuales':
        return `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 17h14M6 17l2-7h8l2 7M9 10c0-2 1.5-3.5 3-3.5s3 1.5 3 3.5"/></svg>`;
      case 'Cajas de Regalo':
        return `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 10h16v9a1 1 0 01-1 1H5a1 1 0 01-1-1v-9zM3 7h18v3H3V7zM12 7v13M12 7c-1.5-2.2-4-2.5-4.5-.8-.4 1.3 1.5 1.8 4.5.8zm0 0c1.5-2.2 4-2.5 4.5-.8.4 1.3-1.5 1.8-4.5.8z"/></svg>`;
      default:
        return `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 19h16M6 19v-6h12v6"/></svg>`;
    }
  }

  // Medallón SVG line-art único (stroke-width="1.5") por cada uno de los 6 postres
  function getProductMedallionSvg(index) {
    switch (index) {
      case 0:
        // Pastel Tres Leches (10 personas): pastel tres leches en capas
        return `<svg class="w-6 h-6 text-[#BE185D]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M3.5 19.5h17M5 19.5V13a2 2 0 012-2h10a2 2 0 012 2v6.5M5 15.5c2 1 3.5-1 5.5 0s3.5-1 5.5 0 2 1 3 0M8 11V8a1.5 1.5 0 011.5-1.5h5A1.5 1.5 0 0116 8v3M12 6.5V4"/><circle cx="12" cy="3" r="0.8" fill="currentColor"/></svg>`;
      case 1:
        // Mini Pastel Bento: mini bento con detalle corazón
        return `<svg class="w-6 h-6 text-[#BE185D]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="12" cy="12" r="5.5"/><path stroke-linecap="round" stroke-linejoin="round" d="M12 10.6c-.9-1.1-2.5-.8-2.9.4-.4 1.1.7 2.4 2.9 3.6 2.2-1.2 3.3-2.5 2.9-3.6-.4-1.2-2-1.5-2.9-.4z"/></svg>`;
      case 2:
        // Rebanada de Cheesecake de Zarzamora: rebanada triangular con fruto
        return `<svg class="w-6 h-6 text-[#BE185D]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 17.5h16v-5L7 6.5 4 12.5v5zM4 15.5h16"/><circle cx="10.5" cy="9.5" r="1.4"/><circle cx="13.5" cy="10.8" r="1.1"/></svg>`;
      case 3:
        // Flan Napolitano Individual: flan con caramelo y plato
        return `<svg class="w-6 h-6 text-[#BE185D]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 18.5h16M6.5 18.5l1.8-9a2 2 0 012-1.5h3.4a2 2 0 012 1.5l1.8 9"/><path stroke-linecap="round" stroke-linejoin="round" d="M8.5 11.5c1.2 1 2.2-.5 3.5.5s2.3-.5 3.5.5"/></svg>`;
      case 4:
        // Caja de 6 Cupcakes Decorados: cupcake decorado
        return `<svg class="w-6 h-6 text-[#BE185D]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M7 13h10l-1.3 6.5a1 1 0 01-1 .5H9.3a1 1 0 01-1-.5L7 13zM6 13c0-2 1.8-3.5 3.8-3.5.5-2 2-3.5 4.2-3.5 1.8 0 3.2 1.2 3.5 3 1.4.4 2.5 1.6 2.5 3.1 0 .5-.4.9-1 .9H7c-.6 0-1-.4-1-.9z"/><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 13l.5 7M13.5 13l-.5 7"/></svg>`;
      case 5:
      default:
        // Caja de 6 Fresas con Chocolate: fresa con baño de chocolate y lazo
        return `<svg class="w-6 h-6 text-[#BE185D]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 7c3.6 0 6 2.5 5.4 6.2-.5 3.3-3.1 6.3-5.4 7.3-2.3-1-4.9-4-5.4-7.3C6 9.5 8.4 7 12 7z"/><path stroke-linecap="round" stroke-linejoin="round" d="M9 6.5L12 4l3 2.5M7.5 13.5c1.8 1.2 2.8-.6 4.5.5s2.7-.6 4.5.5"/></svg>`;
    }
  }

  function getStatusEmblemSvg(isOpen) {
    if (isOpen) {
      return `
        <svg class="w-5 h-5 text-[#BE185D]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 19h16M5 19v-5a2 2 0 012-2h10a2 2 0 012 2v5M7 12V9a2 2 0 012-2h6a2 2 0 012 2v3"/>
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 7V4.5M12 2.5c.6.6.6 1.4 0 2-.6-.6-.6-1.4 0-2z"/>
        </svg>`;
    }
    return `
      <svg class="w-5 h-5 text-[#27272A]/55" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v7M9.5 10h5c1.5 3.5 1 7.5-2.5 10.5C8.5 17.5 8 13.5 9.5 10z"/>
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 10v10.5"/>
      </svg>`;
  }

  function initApp(cliente) {
    const storageKey = `websfactory_cart_v2_${cliente.slug}`;
    let activeCategory = 'Todos';
    const cartMap = new Map();
    const selectedVariants = {
      0: ITEM_VARIANTS[0].options[0],
      4: ITEM_VARIANTS[4].options[0]
    };

    let activeOccasionId = OCCASION_PRESETS[0].id;
    let dedicationText = '';
    let deliveryMode = DELIVERY_MODES[0];
    let scheduleDay = 1;
    let scheduleTime = '12:00';

    try {
      const saved = root.localStorage ? root.localStorage.getItem(storageKey) : null;
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          for (const entry of parsed) {
            const idx = cliente.catalogo.findIndex((p) => p.nombre === entry.nombre);
            if (idx !== -1 && Number(entry.qty) > 0) {
              const spec = ITEM_VARIANTS[idx];
              const variant = spec && spec.options.includes(entry.variant) ? entry.variant : (spec ? spec.options[0] : '');
              cartMap.set(makeCartKey(idx, variant), Math.floor(Number(entry.qty)));
            }
          }
        }
      }
    } catch (_) {
      // Ignorar almacenamiento bloqueado
    }

    function saveCart() {
      try {
        if (!root.localStorage) return;
        const payload = [];
        for (const [key, qty] of cartMap.entries()) {
          const { index, variant } = parseCartKey(key);
          const prod = cliente.catalogo[index];
          if (prod && qty > 0) {
            payload.push({ nombre: prod.nombre, variant, qty });
          }
        }
        root.localStorage.setItem(storageKey, JSON.stringify(payload));
      } catch (_) {
        // Ignorar errores de almacenamiento
      }
    }

    function renderStaticInfo() {
      const banner = document.getElementById('demo-banner');
      const bannerText = document.getElementById('demo-banner-text');
      const bannerCta = document.getElementById('demo-banner-cta');

      if (banner) banner.classList.toggle('hidden', !cliente.modo_demo);
      if (bannerText && cliente.banner_demo) bannerText.textContent = cliente.banner_demo;
      if (bannerCta) {
        const demoMsg = `Hola, vi el sitio de muestra de ${cliente.nombre} y quiero una página así para mi negocio por $399.`;
        bannerCta.href = `${buildWhatsAppBaseUrl(cliente.whatsapp_10_digitos)}?text=${encodeURIComponent(demoMsg)}`;
      }

      const textBindings = {
        'nav-nombre': cliente.nombre,
        'hero-nombre': cliente.nombre,
        'hero-eslogan': cliente.eslogan,
        'hero-direccion': cliente.direccion,
        'location-address': cliente.direccion,
        'qr-url-label': cliente.url_publica,
        'footer-nombre': cliente.nombre,
        'footer-direccion': cliente.direccion
      };

      for (const [id, value] of Object.entries(textBindings)) {
        const el = document.getElementById(id);
        if (el && value) el.textContent = value;
      }

      const hoursList = document.getElementById('hours-list');
      if (hoursList && Array.isArray(cliente.horarios)) {
        hoursList.innerHTML = cliente.horarios
          .map(
            (h, i) => `
            <li class="${i > 0 ? 'text-[#27272A]/75' : ''}">
              ${escapeHtml(h.texto)}
            </li>`
          )
          .join('');
      }
    }

    function updateStatus() {
      const status = evaluateEditorialStatus(
        cliente.horarios,
        new Date(),
        cliente.zona_horaria || 'America/Mexico_City'
      );

      const iconWrap = document.getElementById('status-icon-wrap');
      const textEl = document.getElementById('status-editorial-text');
      if (iconWrap) iconWrap.innerHTML = getStatusEmblemSvg(status.isOpen);
      if (textEl) {
        textEl.textContent = status.statusText;
        textEl.className = status.isOpen
          ? 'tabular-nums font-semibold text-[#27272A]'
          : 'tabular-nums font-medium text-[#27272A]/70';
      }

      const clockEl = document.getElementById('mexico-clock');
      if (clockEl) {
        clockEl.textContent = `Hora en ${cliente.zona_horaria || 'America/Mexico_City'}: ${status.formattedTime} hrs`;
      }
    }

    function setupScrollReveal() {
      const blocks = document.querySelectorAll('.reveal-block');
      if (!blocks.length) return;
      const prefersReduced =
        typeof root.matchMedia === 'function' &&
        root.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced || typeof IntersectionObserver !== 'function') {
        blocks.forEach((b) => b.classList.add('is-visible'));
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.08 }
      );
      blocks.forEach((b) => observer.observe(b));
    }

    function renderCategoryTabs() {
      const container = document.getElementById('category-tabs');
      if (!container) return;

      const categories = ['Todos'];
      for (const item of cliente.catalogo) {
        if (!categories.includes(item.categoria)) {
          categories.push(item.categoria);
        }
      }

      container.innerHTML = categories
        .map((cat) => {
          const active = cat === activeCategory;
          const classes = active
            ? 'inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#BE185D] bg-[#BE185D] text-[#FFFBF7] text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer active:scale-95 transition shadow-sm'
            : 'inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#27272A]/15 bg-white text-[#27272A]/80 hover:border-[#BE185D]/50 text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer active:scale-95 transition';
          const icon = cat === 'Todos' ? '' : getCategoryLineIconSvg(cat);
          return `<button type="button" data-category="${escapeHtml(cat)}" class="${classes}" role="tab" aria-selected="${active}">${icon}<span>${escapeHtml(cat)}</span></button>`;
        })
        .join('');

      container.querySelectorAll('[data-category]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCategory = btn.getAttribute('data-category') || 'Todos';
          renderCategoryTabs();
          renderMenu();
        });
      });
    }

    function getCartItemCountForIndex(index) {
      let count = 0;
      for (const [key, qty] of cartMap.entries()) {
        const parsed = parseCartKey(key);
        if (parsed.index === index) {
          count += qty;
        }
      }
      return count;
    }

    function renderMenu() {
      const container = document.getElementById('menu-sections');
      const countEl = document.getElementById('catalog-count');
      if (!container) return;

      const indexed = cliente.catalogo
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => activeCategory === 'Todos' || item.categoria === activeCategory);

      if (countEl) {
        countEl.textContent = `${indexed.length} ${indexed.length === 1 ? 'opción' : 'opciones'}`;
      }

      const groups = new Map();
      for (const entry of indexed) {
        if (!groups.has(entry.item.categoria)) {
          groups.set(entry.item.categoria, []);
        }
        groups.get(entry.item.categoria).push(entry);
      }

      container.innerHTML = Array.from(groups.entries())
        .map(([categoryName, entries]) => {
          const cardsHtml = entries
            .map(({ item, index }) => {
              const variantSpec = ITEM_VARIANTS[index];
              const activeVariant = variantSpec ? selectedVariants[index] || variantSpec.options[0] : '';
              const cartKey = makeCartKey(index, activeVariant);
              const qty = cartMap.get(cartKey) || 0;
              const totalForProduct = getCartItemCountForIndex(index);
              const badgeText = ITEM_LITERAL_BADGES[index];

              const cardHighlight =
                totalForProduct > 0
                  ? 'border-[#BE185D]/50 bg-[#FDF2F6]/55'
                  : 'border-[#27272A]/12 bg-white/90';

              const variantSelectorHtml = variantSpec
                ? `
                  <div class="pt-2 space-y-1.5">
                    <span class="block text-[11px] uppercase tracking-[0.12em] text-[#27272A]/60 font-semibold">${escapeHtml(variantSpec.label)}:</span>
                    <div class="flex flex-wrap gap-2" role="group" aria-label="${escapeHtml(variantSpec.label)} de ${escapeHtml(item.nombre)}">
                      ${variantSpec.options
                        .map((opt) => {
                          const isSelected = opt === activeVariant;
                          const btnCls = isSelected
                            ? 'px-3 py-1.5 rounded-lg border border-[#BE185D] bg-[#BE185D] text-[#FFFBF7] text-xs font-semibold active:scale-95 cursor-pointer transition'
                            : 'px-3 py-1.5 rounded-lg border border-[#27272A]/20 bg-[#FFFBF7] text-[#27272A]/80 hover:border-[#BE185D]/60 text-xs font-medium active:scale-95 cursor-pointer transition';
                          return `<button type="button" data-variant-index="${index}" data-variant-value="${escapeHtml(opt)}" aria-pressed="${isSelected}" class="${btnCls}">${escapeHtml(opt)}</button>`;
                        })
                        .join('')}
                    </div>
                  </div>`
                : '';

              const actionHtml =
                qty > 0
                  ? `
                  <div class="inline-flex items-center gap-1.5 rounded-xl border border-[#BE185D]/35 bg-[#FDF2F6] p-1 tabular-nums">
                    <button type="button" data-dec-key="${escapeHtml(cartKey)}" aria-label="Disminuir cantidad de ${escapeHtml(item.nombre)}" class="w-8 h-8 rounded-lg bg-white border border-[#27272A]/15 hover:border-[#BE185D] text-[#27272A] text-sm font-semibold active:scale-95 cursor-pointer transition">−</button>
                    <span class="w-6 text-center text-sm font-semibold text-[#27272A]">${qty}</span>
                    <button type="button" data-inc-key="${escapeHtml(cartKey)}" aria-label="Aumentar cantidad de ${escapeHtml(item.nombre)}" class="w-8 h-8 rounded-lg bg-[#BE185D] hover:bg-[#9D174D] text-[#FFFBF7] text-sm font-semibold active:scale-95 cursor-pointer transition">+</button>
                  </div>`
                  : `
                  <button
                    type="button"
                    data-add-key="${escapeHtml(cartKey)}"
                    class="inline-flex items-center gap-2 rounded-xl bg-[#BE185D] hover:bg-[#9D174D] active:scale-95 text-[#FFFBF7] text-xs sm:text-sm font-semibold px-4 py-2.5 shadow-sm transition cursor-pointer"
                  >
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 5v14M5 12h14"/>
                    </svg>
                    <span>Agregar al pedido</span>
                  </button>`;

              return `
                <article class="group rounded-2xl border ${cardHighlight} p-5 shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all duration-200 flex flex-col justify-between gap-4">
                  <div class="flex items-start gap-4">
                    <div class="w-12 h-12 rounded-2xl bg-[#FDF2F6] border border-[#BE185D]/20 flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:border-[#BE185D]/45 transition">
                      ${getProductMedallionSvg(index)}
                    </div>
                    <div class="min-w-0 flex-1 space-y-1.5">
                      <div class="flex flex-wrap items-center gap-2">
                        ${badgeText ? `<span class="inline-block text-[11px] font-semibold text-[#BE185D] bg-[#FDF2F6] border border-[#BE185D]/20 rounded-lg px-2.5 py-0.5">${escapeHtml(badgeText)}</span>` : ''}
                      </div>
                      <h4 class="font-editorial text-xl font-medium text-[#27272A] leading-snug">${escapeHtml(item.nombre)}</h4>
                      <p class="text-sm text-[#27272A]/75 leading-relaxed">${escapeHtml(item.descripcion)}</p>
                      ${variantSelectorHtml}
                    </div>
                  </div>
                  <div class="flex items-center justify-between gap-4 pt-3 border-t border-[#27272A]/10">
                    <span class="tabular-nums text-lg font-semibold text-[#27272A]">${formatMXN(item.precio)}</span>
                    ${actionHtml}
                  </div>
                </article>`;
            })
            .join('');

          return `
            <div class="menu-category-group reveal-block is-visible space-y-4">
              <h3 class="font-editorial text-xl font-medium text-[#BE185D] pb-2 border-b border-[#27272A]/12 flex items-center gap-2.5">
                <span class="w-7 h-7 rounded-lg bg-[#FDF2F6] border border-[#BE185D]/20 inline-flex items-center justify-center text-[#BE185D]">
                  ${getCategoryLineIconSvg(categoryName)}
                </span>
                <span>${escapeHtml(categoryName)}</span>
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">${cardsHtml}</div>
            </div>`;
        })
        .join('');

      container.querySelectorAll('[data-variant-index]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-variant-index'));
          const val = btn.getAttribute('data-variant-value');
          if (ITEM_VARIANTS[idx] && ITEM_VARIANTS[idx].options.includes(val)) {
            selectedVariants[idx] = val;
            renderMenu();
            renderOccasionBuilder();
          }
        });
      });

      container.querySelectorAll('[data-add-key], [data-inc-key]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-add-key') ?? btn.getAttribute('data-inc-key');
          updateCartItemByKey(key, 1);
        });
      });

      container.querySelectorAll('[data-dec-key]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-dec-key');
          updateCartItemByKey(key, -1);
        });
      });
    }

    function renderOccasionBuilder() {
      const detailPanel = document.getElementById('occasion-detail-panel');
      const presetBtns = document.querySelectorAll('[data-occasion-id]');
      if (!detailPanel) return;

      const preset = OCCASION_PRESETS.find((p) => p.id === activeOccasionId) || OCCASION_PRESETS[0];
      const computed = computeOccasionTotal(cliente, preset, selectedVariants);

      presetBtns.forEach((btn) => {
        const isCurrent = btn.getAttribute('data-occasion-id') === preset.id;
        btn.setAttribute('aria-pressed', String(isCurrent));
        btn.className = isCurrent
          ? 'w-full text-left rounded-2xl border border-[#BE185D] bg-white p-4 shadow-sm transition active:scale-95 cursor-pointer'
          : 'w-full text-left rounded-2xl border border-[#27272A]/15 bg-white/80 hover:border-[#BE185D]/50 p-4 transition active:scale-95 cursor-pointer';
      });

      const itemsListHtml = computed.items
        .map((it) => {
          const variantSpec = ITEM_VARIANTS[it.index];
          const variantPills = variantSpec
            ? `<div class="mt-2 flex flex-wrap items-center gap-1.5">
                <span class="text-[11px] text-[#27272A]/60">${escapeHtml(variantSpec.label)}:</span>
                ${variantSpec.options
                  .map((opt) => {
                    const active = opt === it.variant;
                    const cls = active
                      ? 'px-2.5 py-1 rounded-lg bg-[#BE185D] text-[#FFFBF7] text-[11px] font-semibold active:scale-95 cursor-pointer transition'
                      : 'px-2.5 py-1 rounded-lg bg-[#F7EFEA] border border-[#27272A]/15 text-[#27272A]/80 hover:border-[#BE185D]/60 text-[11px] font-medium active:scale-95 cursor-pointer transition';
                    return `<button type="button" data-occasion-variant-idx="${it.index}" data-occasion-variant-val="${escapeHtml(opt)}" class="${cls}">${escapeHtml(opt)}</button>`;
                  })
                  .join('')}
              </div>`
            : '';

          return `
            <li class="py-3 flex items-start justify-between gap-3">
              <div class="flex items-start gap-3 min-w-0">
                <span class="w-9 h-9 rounded-xl bg-[#FDF2F6] border border-[#BE185D]/20 flex items-center justify-center shrink-0">
                  ${getProductMedallionSvg(it.index)}
                </span>
                <div class="min-w-0">
                  <p class="font-editorial text-base font-medium text-[#27272A] leading-snug">${it.qty}x ${escapeHtml(it.nombre)}</p>
                  <p class="text-xs text-[#27272A]/65 tabular-nums">${formatMXN(it.precio)} c/u${it.variant ? ` · ${escapeHtml(it.variant)}` : ''}</p>
                  ${variantPills}
                </div>
              </div>
              <span class="tabular-nums text-sm font-semibold text-[#27272A] shrink-0">${formatMXN(it.subtotal)}</span>
            </li>`;
        })
        .join('');

      detailPanel.innerHTML = `
        <div class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A]/10 pb-3">
            <div>
              <span class="inline-block text-[11px] font-semibold text-[#BE185D] bg-[#FDF2F6] border border-[#BE185D]/20 rounded-lg px-2.5 py-0.5">${escapeHtml(preset.portionsBadge)}</span>
              <h3 class="font-editorial text-2xl font-medium text-[#27272A] mt-1">${escapeHtml(preset.title)}</h3>
            </div>
            <div class="text-right">
              <span class="block text-[11px] uppercase tracking-wider text-[#27272A]/55">Suma exacta</span>
              <span id="occasion-total-amount" class="font-editorial text-2xl font-semibold text-[#BE185D] tabular-nums">${formatMXN(computed.total)}</span>
            </div>
          </div>

          <p class="text-sm text-[#27272A]/75">${escapeHtml(preset.subtitle)}</p>

          <ul class="divide-y divide-[#27272A]/10">${itemsListHtml}</ul>
        </div>

        <div class="pt-4 border-t border-[#27272A]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p class="text-xs text-[#27272A]/65">Se agrega ítem por ítem con sus precios reales de vitrina.</p>
          <button
            type="button"
            id="occasion-add-btn"
            class="inline-flex items-center justify-center gap-2 rounded-xl bg-[#BE185D] hover:bg-[#9D174D] active:scale-95 text-[#FFFBF7] text-sm font-semibold px-5 py-3 shadow-sm cursor-pointer transition whitespace-nowrap"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 5v14M5 12h14"/>
            </svg>
            <span>Sumar selección al pedido</span>
          </button>
        </div>
      `;

      detailPanel.querySelectorAll('[data-occasion-variant-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-occasion-variant-idx'));
          const val = btn.getAttribute('data-occasion-variant-val');
          if (ITEM_VARIANTS[idx] && ITEM_VARIANTS[idx].options.includes(val)) {
            selectedVariants[idx] = val;
            renderOccasionBuilder();
            renderMenu();
          }
        });
      });

      const addBtn = document.getElementById('occasion-add-btn');
      if (addBtn) {
        addBtn.addEventListener('click', () => {
          for (const it of computed.items) {
            const key = makeCartKey(it.index, it.variant);
            cartMap.set(key, (cartMap.get(key) || 0) + it.qty);
          }
          saveCart();
          renderMenu();
          renderStudioAndCart();
          openDrawer();
        });
      }
    }

    function getCartEntries() {
      const entries = [];
      for (const [key, qty] of cartMap.entries()) {
        const { index, variant } = parseCartKey(key);
        const prod = cliente.catalogo[index];
        if (prod && qty > 0) {
          entries.push({
            key,
            index,
            variant,
            nombre: prod.nombre,
            precio: prod.precio,
            qty
          });
        }
      }
      return entries;
    }

    function openDrawer() {
      const rootEl = document.getElementById('cart-drawer-root');
      const panelEl = document.getElementById('cart-drawer-panel');
      if (!rootEl || !panelEl) return;
      rootEl.classList.remove('hidden');
      rootEl.setAttribute('aria-hidden', 'false');
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => panelEl.classList.remove('translate-x-full'));
      } else {
        panelEl.classList.remove('translate-x-full');
      }
    }

    function closeDrawer() {
      const rootEl = document.getElementById('cart-drawer-root');
      const panelEl = document.getElementById('cart-drawer-panel');
      if (!rootEl || !panelEl) return;
      panelEl.classList.add('translate-x-full');
      rootEl.setAttribute('aria-hidden', 'true');
      setTimeout(() => {
        if (panelEl.classList.contains('translate-x-full')) {
          rootEl.classList.add('hidden');
        }
      }, 200);
    }

    function syncScheduleControls() {
      const daySelect = document.getElementById('schedule-day');
      const timeSelect = document.getElementById('schedule-time');
      const rangeHint = document.getElementById('schedule-range-hint');
      const validationMsg = document.getElementById('schedule-validation-msg');

      const slots = getTimeSlotsForDay(cliente.horarios, scheduleDay);
      if (slots.length > 0 && !slots.includes(scheduleTime)) {
        scheduleTime = slots[0];
      }

      if (daySelect) {
        daySelect.value = String(scheduleDay);
      }

      if (timeSelect) {
        timeSelect.innerHTML = slots
          .map((slot) => `<option value="${slot}"${slot === scheduleTime ? ' selected' : ''}>${slot} hrs</option>`)
          .join('');
        timeSelect.value = scheduleTime;
      }

      const schedCheck = validateScheduleSelection(cliente.horarios, scheduleDay, scheduleTime);
      if (rangeHint && schedCheck.apertura && schedCheck.cierre) {
        rangeHint.textContent = `${DAY_ABBR[scheduleDay]}: ${schedCheck.apertura} a ${schedCheck.cierre}`;
      }
      if (validationMsg) {
        validationMsg.textContent = schedCheck.valid
          ? `Horario válido para ${schedCheck.dayName} (${schedCheck.apertura}–${schedCheck.cierre}, America/Mexico_City).`
          : schedCheck.reason;
      }
    }

    function renderStudioAndCart() {
      const dedicationInput = document.getElementById('dedication-input');
      const dedicationCounter = document.getElementById('dedication-counter');
      const dedicationPreview = document.getElementById('dedication-preview-text');
      const bentoSvgText = document.getElementById('bento-svg-text');
      const previewDeliveryBadge = document.getElementById('preview-delivery-badge');
      const deliveryButtons = document.querySelectorAll('[data-delivery-mode]');

      const floatingBar = document.getElementById('floating-cart-bar');
      const floatingCount = document.getElementById('floating-cart-count');
      const floatingTotal = document.getElementById('floating-cart-total');
      const drawerItems = document.getElementById('drawer-items');
      const drawerTotal = document.getElementById('drawer-total');
      const drawerDelivery = document.getElementById('drawer-delivery-mode');
      const drawerScheduleLabel = document.getElementById('drawer-schedule-label');
      const drawerDedication = document.getElementById('drawer-dedication');
      const waBtn = document.getElementById('whatsapp-order-btn');
      const studioWaCta = document.getElementById('studio-wa-cta');
      const notesInput = document.getElementById('order-notes');

      const cleanDedication = normalizeDedication(dedicationText);
      const rawLength = dedicationInput ? dedicationInput.value.length : cleanDedication.length;

      if (dedicationCounter) {
        dedicationCounter.textContent = `${rawLength}/45`;
      }

      // Actualizar texto dentro del Pastel Bento SVG en tiempo real
      if (bentoSvgText) {
        const lines = wrapBentoText(cleanDedication);
        const startY = lines.length === 2 ? 108 : 116;
        bentoSvgText.setAttribute('y', String(startY));
        bentoSvgText.setAttribute('fill', cleanDedication ? '#BE185D' : '#27272A');
        bentoSvgText.setAttribute('fill-opacity', cleanDedication ? '1' : '0.45');
        bentoSvgText.innerHTML = lines
          .map((line, idx) => `<tspan x="140" dy="${idx === 0 ? '0' : '20'}">${escapeHtml(line)}</tspan>`)
          .join('');
      }

      if (dedicationPreview) {
        if (cleanDedication) {
          dedicationPreview.textContent = `“${cleanDedication}”`;
          dedicationPreview.className = 'mt-2 font-editorial italic text-lg text-[#BE185D] text-center break-words max-w-full';
        } else {
          dedicationPreview.textContent = 'Sin dedicatoria escrita';
          dedicationPreview.className = 'mt-2 font-editorial italic text-lg text-[#27272A]/45 text-center break-words max-w-full';
        }
      }

      if (previewDeliveryBadge) {
        previewDeliveryBadge.textContent = `Entrega: ${deliveryMode}`;
      }

      deliveryButtons.forEach((btn) => {
        const mode = btn.getAttribute('data-delivery-mode');
        const active = mode === deliveryMode;
        btn.setAttribute('aria-pressed', String(active));
        btn.className = active
          ? 'rounded-xl px-4 py-3 text-left border border-[#BE185D] bg-[#FDF2F6] text-[#27272A] transition active:scale-95 cursor-pointer'
          : 'rounded-xl px-4 py-3 text-left border border-[#27272A]/20 bg-[#FFFBF7] text-[#27272A]/80 hover:border-[#BE185D]/60 transition active:scale-95 cursor-pointer';
      });

      const entries = getCartEntries();
      const totalItems = entries.reduce((sum, e) => sum + e.qty, 0);
      const totalAmount = entries.reduce((sum, e) => sum + e.precio * e.qty, 0);

      if (floatingBar) {
        floatingBar.classList.toggle('hidden', totalItems === 0);
      }
      if (floatingCount) {
        floatingCount.textContent = `${totalItems} ${totalItems === 1 ? 'producto' : 'productos'} · ${deliveryMode}`;
      }
      if (floatingTotal) {
        floatingTotal.textContent = formatMXN(totalAmount);
      }
      if (drawerTotal) {
        drawerTotal.textContent = formatMXN(totalAmount);
      }
      if (drawerDelivery) {
        drawerDelivery.textContent = deliveryMode;
      }
      if (drawerScheduleLabel) {
        drawerScheduleLabel.textContent = `${DAY_FULL[scheduleDay] || 'Lunes'} · ${scheduleTime} hrs`;
      }
      if (drawerDedication) {
        drawerDedication.textContent = cleanDedication ? `“${cleanDedication}”` : 'Sin frase';
      }

      if (drawerItems) {
        if (entries.length === 0) {
          drawerItems.innerHTML =
            '<p class="text-sm text-[#27272A]/60 py-8 text-center">No has agregado postres a tu pedido.</p>';
        } else {
          drawerItems.innerHTML = entries
            .map(
              (entry) => `
              <div class="py-4 flex items-center justify-between gap-3">
                <div class="min-w-0">
                  <p class="font-editorial text-base font-medium text-[#27272A] truncate">${escapeHtml(entry.nombre)}</p>
                  <p class="text-xs text-[#27272A]/65 tabular-nums">${entry.variant ? `${escapeHtml(entry.variant)} · ` : ''}${formatMXN(entry.precio)} c/u · ${formatMXN(entry.precio * entry.qty)}</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0 tabular-nums">
                  <button type="button" data-drawer-dec="${escapeHtml(entry.key)}" aria-label="Disminuir cantidad" class="w-7 h-7 rounded-lg border border-[#27272A]/20 hover:border-[#BE185D] active:scale-95 text-sm cursor-pointer">−</button>
                  <span class="w-5 text-center text-sm font-semibold">${entry.qty}</span>
                  <button type="button" data-drawer-inc="${escapeHtml(entry.key)}" aria-label="Aumentar cantidad" class="w-7 h-7 rounded-lg border border-[#27272A]/20 hover:border-[#BE185D] active:scale-95 text-sm cursor-pointer">+</button>
                  <button type="button" data-drawer-rm="${escapeHtml(entry.key)}" aria-label="Quitar producto" class="ml-1 text-xs text-[#27272A]/50 hover:text-[#BE185D] px-1 cursor-pointer">✕</button>
                </div>
              </div>`
            )
            .join('');

          drawerItems.querySelectorAll('[data-drawer-dec]').forEach((btn) => {
            btn.addEventListener('click', () => {
              updateCartItemByKey(btn.getAttribute('data-drawer-dec'), -1);
            });
          });
          drawerItems.querySelectorAll('[data-drawer-inc]').forEach((btn) => {
            btn.addEventListener('click', () => {
              updateCartItemByKey(btn.getAttribute('data-drawer-inc'), 1);
            });
          });
          drawerItems.querySelectorAll('[data-drawer-rm]').forEach((btn) => {
            btn.addEventListener('click', () => {
              cartMap.delete(btn.getAttribute('data-drawer-rm'));
              saveCart();
              renderMenu();
              renderStudioAndCart();
              if (cartMap.size === 0) closeDrawer();
            });
          });
        }
      }

      const notes = notesInput ? notesInput.value : '';
      const studioConfig = {
        dedication: cleanDedication,
        deliveryMode,
        scheduleDay,
        scheduleTime
      };
      const waLabel =
        (cliente.funciones && cliente.funciones.texto_boton_pedido) ||
        'Cotizar / Pedir por WhatsApp';

      if (studioWaCta) {
        studioWaCta.textContent = waLabel;
        studioWaCta.href = buildOrderWhatsAppUrl(cliente, entries, notes, studioConfig);
      }

      if (waBtn) {
        waBtn.textContent = waLabel;
        if (entries.length === 0) {
          waBtn.href = buildWhatsAppBaseUrl(cliente.whatsapp_10_digitos);
          waBtn.setAttribute('aria-disabled', 'true');
          waBtn.classList.add('opacity-50', 'pointer-events-none');
        } else {
          waBtn.href = buildOrderWhatsAppUrl(cliente, entries, notes, studioConfig);
          waBtn.setAttribute('aria-disabled', 'false');
          waBtn.classList.remove('opacity-50', 'pointer-events-none');
        }
      }
    }

    function updateCartItemByKey(key, delta) {
      const { index } = parseCartKey(key);
      if (index < 0 || index >= cliente.catalogo.length) return;
      const nextQty = (cartMap.get(key) || 0) + delta;

      if (nextQty <= 0) {
        cartMap.delete(key);
      } else {
        cartMap.set(key, nextQty);
      }

      saveCart();
      renderMenu();
      renderStudioAndCart();
      if (cartMap.size === 0) {
        closeDrawer();
      }
    }

    function clearCart() {
      cartMap.clear();
      saveCart();
      renderMenu();
      renderStudioAndCart();
      closeDrawer();
    }

    const openDrawerBtn = document.getElementById('open-drawer-btn');
    const closeDrawerBtn = document.getElementById('close-drawer-btn');
    const backdropEl = document.getElementById('cart-backdrop');
    const clearBtn = document.getElementById('clear-cart-btn');
    const notesInput = document.getElementById('order-notes');
    const dedicationInput = document.getElementById('dedication-input');
    const scheduleDayEl = document.getElementById('schedule-day');
    const scheduleTimeEl = document.getElementById('schedule-time');

    if (dedicationInput) {
      dedicationInput.addEventListener('input', () => {
        dedicationText = dedicationInput.value;
        renderStudioAndCart();
      });
    }

    document.querySelectorAll('[data-delivery-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deliveryMode = normalizeDeliveryMode(btn.getAttribute('data-delivery-mode'));
        renderStudioAndCart();
      });
    });

    document.querySelectorAll('[data-occasion-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeOccasionId = btn.getAttribute('data-occasion-id') || OCCASION_PRESETS[0].id;
        renderOccasionBuilder();
      });
    });

    if (scheduleDayEl) {
      scheduleDayEl.addEventListener('change', () => {
        scheduleDay = Number(scheduleDayEl.value);
        syncScheduleControls();
        renderStudioAndCart();
      });
    }

    if (scheduleTimeEl) {
      scheduleTimeEl.addEventListener('change', () => {
        scheduleTime = scheduleTimeEl.value;
        syncScheduleControls();
        renderStudioAndCart();
      });
    }

    if (openDrawerBtn) openDrawerBtn.addEventListener('click', openDrawer);
    if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
    if (backdropEl) backdropEl.addEventListener('click', closeDrawer);
    if (clearBtn) clearBtn.addEventListener('click', clearCart);
    if (notesInput) notesInput.addEventListener('input', renderStudioAndCart);

    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', (evt) => {
        if (evt.key === 'Escape') {
          closeDrawer();
        }
      });
    }

    renderStaticInfo();
    renderCategoryTabs();
    renderMenu();
    renderOccasionBuilder();
    syncScheduleControls();
    renderStudioAndCart();
    updateStatus();
    setupScrollReveal();
    setInterval(updateStatus, 30000);
  }

  async function bootstrap() {
    let cliente = CLIENTE_FALLBACK;
    try {
      if (typeof fetch === 'function' && root.location && root.location.protocol !== 'file:') {
        const res = await fetch('./cliente.json', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && data.slug === CLIENTE_FALLBACK.slug && Array.isArray(data.catalogo)) {
            cliente = data;
          }
        }
      }
    } catch (_) {
      // Respaldo validado si se abre localmente sin servidor HTTP
    }
    initApp(cliente);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
      bootstrap();
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      CLIENTE_FALLBACK,
      DELIVERY_MODES,
      ITEM_VARIANTS,
      ITEM_LITERAL_BADGES,
      OCCASION_PRESETS,
      parseMinutes,
      getMexicoCityTimeParts,
      getTimeSlotsForDay,
      validateScheduleSelection,
      evaluateEditorialStatus,
      normalizeDeliveryMode,
      normalizeDedication,
      wrapBentoText,
      makeCartKey,
      parseCartKey,
      computeOccasionTotal,
      formatMXN,
      buildWhatsAppBaseUrl,
      buildOrderWhatsAppUrl
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);