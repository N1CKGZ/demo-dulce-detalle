export type VitrinaCategory =
  | 'todos'
  | 'pasteles'
  | 'bento'
  | 'cajas'
  | 'rebanadas';

export type LeadTimeHours = 0 | 24 | 48 | 72;

export interface VitrinaItem {
  readonly id: string;
  readonly name: string;
  readonly category: Exclude<VitrinaCategory, 'todos'>;
  readonly categoryLabel: string;
  readonly description: string;
  readonly notes: string;
  readonly servings: string;
  readonly weightOrSize: string;
  readonly priceMxn: number;
  readonly leadHours: LeadTimeHours;
  readonly leadBadge: string;
  readonly image: string;
  readonly imageAlt: string;
  readonly allergens: readonly string[];
}

export interface CakeSizeOption {
  readonly id: string;
  readonly guestsLabel: string;
  readonly diameterLabel: string;
  readonly approxWeightKg: string;
  readonly basePriceMxn: number;
  readonly leadHours: 48 | 72;
  readonly tiers: 1 | 2;
  readonly leadNote: string;
}

export interface CakeSpongeOption {
  readonly id: string;
  readonly name: string;
  readonly note: string;
  readonly swatchHex: string;
  readonly priceDeltaMxn: number;
}

export interface CakeFillingOption {
  readonly id: string;
  readonly name: string;
  readonly note: string;
  readonly swatchHex: string;
  readonly priceDeltaMxn: number;
}

export interface CakeFrostingOption {
  readonly id: string;
  readonly name: string;
  readonly note: string;
  readonly surfaceHex: string;
  readonly rimHex: string;
  readonly scriptHex: string;
  readonly ribbonHex: string;
  readonly priceDeltaMxn: number;
}

export const WHATSAPP_NUMBER = '527561170294';
export const DELIVERY_FEE_MXN = 65;

export const OPERATING_HOURS = {
  tueSat: { openHour: 9, openMin: 30, closeHour: 19, closeMin: 30 },
  sunday: { openHour: 10, openMin: 0, closeHour: 16, closeMin: 0 },
  closedWeekday: 1, // Monday = 1 in JS Date.getDay()
} as const;

export const VITRINA_CATEGORIES: readonly { id: VitrinaCategory; label: string }[] = [
  { id: 'todos', label: 'Toda la vitrina' },
  { id: 'pasteles', label: 'Pasteles de vitrina' },
  { id: 'bento', label: 'Bento y regalo' },
  { id: 'cajas', label: 'Cajas degustación' },
  { id: 'rebanadas', label: 'Rebanadas' },
];

export const VITRINA_ITEMS: readonly VitrinaItem[] = [
  {
    id: 'tres-leches-papantla',
    name: 'Tres Leches de Vainilla de Papantla',
    category: 'pasteles',
    categoryLabel: 'Pasteles de vitrina',
    description:
      'Bizcocho aireado reposado 12 horas en infusión de vaina entera, coronado con mascarpone batido y fruta de temporada.',
    notes: 'Vaina de Papantla · Mascarpone ligero · Higo y zarzamora',
    servings: '10–12 porciones',
    weightOrSize: 'Ø 18 cm · 1.6 kg',
    priceMxn: 480,
    leadHours: 0,
    leadBadge: 'Disponible hoy',
    image: './images/cake-tres-leches.webp',
    imageAlt: 'Pastel tres leches artesanal con crema de mascarpone, higos frescos y zarzamoras',
    allergens: ['Lácteos', 'Huevo', 'Gluten'],
  },
  {
    id: 'tarta-cacao-oaxaca',
    name: 'Pastel de Cacao Oaxaqueño 70%',
    category: 'pasteles',
    categoryLabel: 'Pasteles de vitrina',
    description:
      'Capas húmedas de bizcocho oscuro con ganache satinado de cacao criollo, toque de café de altura y cristales de flor de sal.',
    notes: 'Cacao 70% Sierra Sur · Ganache amargo · Flor de sal',
    servings: '10–12 porciones',
    weightOrSize: 'Ø 18 cm · 1.7 kg',
    priceMxn: 540,
    leadHours: 24,
    leadBadge: '24 h de anticipación',
    image: './images/cake-chocolate.webp',
    imageAlt: 'Pastel artesanal de cacao oaxaqueño 70% con cubierta de ganache satinado y cacao espolvoreado',
    allergens: ['Lácteos', 'Huevo', 'Gluten'],
  },
  {
    id: 'bento-higo-mascarpone',
    name: 'Bento de Higo y Mascarpone',
    category: 'bento',
    categoryLabel: 'Bento y regalo',
    description:
      'Formato íntimo en caja kraft con listón de algodón, relleno de compota casera de higo y zarzamora con crema fresca.',
    notes: 'Caja de regalo · Compota de temporada · Betún de mascarpone',
    servings: '2–4 porciones',
    weightOrSize: 'Ø 11 cm · 480 g',
    priceMxn: 245,
    leadHours: 0,
    leadBadge: 'Disponible hoy',
    image: './images/cake-bento.webp',
    imageAlt: 'Mini pastel bento artesanal con betún claro y decoración botánica en caja de regalo',
    allergens: ['Lácteos', 'Huevo', 'Gluten'],
  },
  {
    id: 'bento-pistache-limon',
    name: 'Bento de Limón, Amapola y Pistache',
    category: 'bento',
    categoryLabel: 'Bento y regalo',
    description:
      'Bizcocho aromático de ralladura de limón amarillo y semilla de amapola con crema tostada de pistache y mensaje breve.',
    notes: 'Pistache tostado en obrador · Limón real · Mensaje corto',
    servings: '2–4 porciones',
    weightOrSize: 'Ø 11 cm · 500 g',
    priceMxn: 265,
    leadHours: 24,
    leadBadge: '24 h de anticipación',
    image: './images/cake-bento.webp',
    imageAlt: 'Pastel bento artesanal decorado a mano con detalles de pistache y crema suiza',
    allergens: ['Lácteos', 'Huevo', 'Gluten', 'Pistache'],
  },
  {
    id: 'caja-degustacion-6',
    name: 'Caja Degustación del Obrador',
    category: 'cajas',
    categoryLabel: 'Cajas degustación',
    description:
      'Selección de 6 piezas del día: dos financiers de almendra, dos tartaletas de zarzamora y dos cuadritos de ganache de cacao.',
    notes: '6 piezas surtidas · Horneado a primera hora',
    servings: '6 piezas',
    weightOrSize: '620 g · Caja rígida',
    priceMxn: 340,
    leadHours: 0,
    leadBadge: 'Disponible hoy',
    image: './images/box-degustacion.webp',
    imageAlt: 'Caja degustación con seis piezas de repostería artesanal surtida sobre lino natural',
    allergens: ['Lácteos', 'Huevo', 'Gluten', 'Almendra'],
  },
  {
    id: 'caja-celebracion-12',
    name: 'Caja Mesa de Sobremesa (12 piezas)',
    category: 'cajas',
    categoryLabel: 'Cajas degustación',
    description:
      'Doce bocados de pastelería fina pensados para reuniones: tartaletas de higo, choux de pistache, brownie 70% y madalenas de vainilla.',
    notes: '12 piezas para compartir · Empaque térmico con listón',
    servings: '12 piezas',
    weightOrSize: '1.25 kg · Caja doble',
    priceMxn: 620,
    leadHours: 48,
    leadBadge: '48 h de anticipación',
    image: './images/box-degustacion.webp',
    imageAlt: 'Caja grande de doce piezas de pastelería artesanal para reuniones y sobremesas',
    allergens: ['Lácteos', 'Huevo', 'Gluten', 'Pistache', 'Almendra'],
  },
  {
    id: 'rebanada-tres-leches',
    name: 'Rebanada Tres Leches & Fruta Fresca',
    category: 'rebanadas',
    categoryLabel: 'Rebanadas',
    description:
      'Corte generoso de nuestra vitrina matutina con mascarpone ligero y fruta fresca de estación.',
    notes: 'Corte de vitrina · Mantequilla fermentada',
    servings: '1 porción',
    weightOrSize: '185 g',
    priceMxn: 85,
    leadHours: 0,
    leadBadge: 'Disponible hoy',
    image: './images/cake-tres-leches.webp',
    imageAlt: 'Rebanada individual de pastel tres leches con mascarpone y fruta fresca',
    allergens: ['Lácteos', 'Huevo', 'Gluten'],
  },
  {
    id: 'rebanada-ganache-cacao',
    name: 'Rebanada Ganache 70% & Flor de Sal',
    category: 'rebanadas',
    categoryLabel: 'Rebanadas',
    description:
      'Rebanada densa y equilibrada de cacao oaxaqueño sin exceso de azúcar, terminada con escamas de sal de mar.',
    notes: 'Cacao 70% · Textura fundente',
    servings: '1 porción',
    weightOrSize: '175 g',
    priceMxn: 92,
    leadHours: 0,
    leadBadge: 'Disponible hoy',
    image: './images/cake-chocolate.webp',
    imageAlt: 'Rebanada de pastel de cacao semiamargo con capas de ganache satinado',
    allergens: ['Lácteos', 'Huevo', 'Gluten'],
  },
];

export const CAKE_SIZES: readonly CakeSizeOption[] = [
  {
    id: '6-8',
    guestsLabel: '6–8 personas',
    diameterLabel: '14 cm',
    approxWeightKg: '0.95 kg',
    basePriceMxn: 420,
    leadHours: 48,
    tiers: 1,
    leadNote: '48 h de horno y reposo',
  },
  {
    id: '12-15',
    guestsLabel: '12–15 personas',
    diameterLabel: '18 cm',
    approxWeightKg: '1.65 kg',
    basePriceMxn: 640,
    leadHours: 48,
    tiers: 1,
    leadNote: '48 h de horno y reposo',
  },
  {
    id: '20-25',
    guestsLabel: '20–25 personas',
    diameterLabel: '22 cm',
    approxWeightKg: '2.50 kg',
    basePriceMxn: 920,
    leadHours: 48,
    tiers: 1,
    leadNote: '48 h de horno y reposo',
  },
  {
    id: '35-40',
    guestsLabel: '35–40 personas',
    diameterLabel: '26 cm · 2 pisos',
    approxWeightKg: '4.20 kg',
    basePriceMxn: 1580,
    leadHours: 72,
    tiers: 2,
    leadNote: '72 h por estructura de 2 pisos',
  },
];

export const CAKE_SPONGES: readonly CakeSpongeOption[] = [
  {
    id: 'vainilla-papantla',
    name: 'Vainilla de Papantla',
    note: 'Miga tierna con mantequilla fermentada y semillas de vaina natural.',
    swatchHex: '#E8D9B5',
    priceDeltaMxn: 0,
  },
  {
    id: 'cacao-70',
    name: 'Cacao 70%',
    note: 'Cacao oaxaqueño tostado con fondo aromático y dulzor moderado.',
    swatchHex: '#4A3126',
    priceDeltaMxn: 35,
  },
  {
    id: 'limon-amapola',
    name: 'Limón y amapola',
    note: 'Cítrico fresco con ralladura de limón amarillo y amapola crujiente.',
    swatchHex: '#DEC98B',
    priceDeltaMxn: 25,
  },
  {
    id: 'red-velvet-natural',
    name: 'Red Velvet natural',
    note: 'Color profundo con cacao suave y extracto de betabel rostizado.',
    swatchHex: '#7B2C38',
    priceDeltaMxn: 45,
  },
];

export const CAKE_FILLINGS: readonly CakeFillingOption[] = [
  {
    id: 'compota-higo-zarzamora',
    name: 'Compota de higo y zarzamora',
    note: 'Cocción lenta en cobre con acidez equilibrada de fruta entera.',
    swatchHex: '#6B2737',
    priceDeltaMxn: 0,
  },
  {
    id: 'crema-pistache',
    name: 'Crema de pistache',
    note: 'Pasta de pistache tostado en casa emulsionada con crema ligera.',
    swatchHex: '#7A8E6E',
    priceDeltaMxn: 75,
  },
  {
    id: 'ganache-semiamargo',
    name: 'Ganache semiamargo',
    note: 'Chocolate 70% emulsionado en frío, untuoso y limpio en boca.',
    swatchHex: '#35221A',
    priceDeltaMxn: 45,
  },
  {
    id: 'dulce-de-leche',
    name: 'Dulce de leche',
    note: 'Reducción artesanal de leche entera con pizca de flor de sal.',
    swatchHex: '#B67B4B',
    priceDeltaMxn: 30,
  },
];

export const CAKE_FROSTINGS: readonly CakeFrostingOption[] = [
  {
    id: 'mascarpone-natural',
    name: 'Mascarpone natural',
    note: 'Acabado ligero, sedoso y menos dulce; requiere refrigeración constante.',
    surfaceHex: '#F7F2E7',
    rimHex: '#E8DFCE',
    scriptHex: '#6B2737',
    ribbonHex: '#6B2737',
    priceDeltaMxn: 0,
  },
  {
    id: 'buttercream-suizo',
    name: 'Buttercream suizo',
    note: 'Merengue suizo con mantequilla fermentada; ideal para exteriores templados.',
    surfaceHex: '#F2E7D3',
    rimHex: '#DFCEB2',
    scriptHex: '#4E6248',
    ribbonHex: '#4E6248',
    priceDeltaMxn: 40,
  },
  {
    id: 'ganache-satinado',
    name: 'Ganache satinado',
    note: 'Cobertura lisa de cacao oscuro con acabado aterciopelado y firme.',
    surfaceHex: '#3A261E',
    rimHex: '#52382C',
    scriptHex: '#F4EAE0',
    ribbonHex: '#B8A086',
    priceDeltaMxn: 65,
  },
];

export const DEDICATION_PRESETS: readonly string[] = [
  'Feliz cumpleaños, Sofía',
  'Para celebrar juntos',
  'Gracias por todo, mamá',
  'Felices 30 años',
];

export function formatMxn(amount: number): string {
  return `$${amount.toLocaleString('es-MX')} MXN`;
}
