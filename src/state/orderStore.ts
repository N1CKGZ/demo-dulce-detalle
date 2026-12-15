import type { LeadTimeHours, VitrinaItem } from '../data/patisserie';

export interface CustomCakeSpec {
  readonly sizeId: string;
  readonly guestsLabel: string;
  readonly diameterLabel: string;
  readonly approxWeightKg: string;
  readonly tiers: 1 | 2;
  readonly spongeName: string;
  readonly fillingName: string;
  readonly frostingName: string;
  readonly dedication: string;
}

export interface OrderLineItem {
  readonly lineId: string;
  readonly kind: 'vitrina' | 'custom';
  readonly sourceId: string;
  readonly name: string;
  readonly summary: string;
  readonly unitPriceMxn: number;
  readonly leadHours: LeadTimeHours;
  readonly quantity: number;
  readonly customSpec?: CustomCakeSpec;
}

type StoreListener = (items: readonly OrderLineItem[]) => void;

class OrderStore {
  private items: OrderLineItem[] = [];
  private listeners = new Set<StoreListener>();
  private customCounter = 0;

  subscribe(listener: StoreListener): () => void {
    this.listeners.add(listener);
    listener(this.items);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snapshot = [...this.items];
    this.listeners.forEach((listener) => listener(snapshot));
  }

  getItems(): readonly OrderLineItem[] {
    return this.items;
  }

  getVitrinaQuantity(itemId: string): number {
    const found = this.items.find((line) => line.kind === 'vitrina' && line.sourceId === itemId);
    return found ? found.quantity : 0;
  }

  getTotalCount(): number {
    return this.items.reduce((acc, item) => acc + item.quantity, 0);
  }

  getSubtotalMxn(): number {
    return this.items.reduce((acc, item) => acc + item.unitPriceMxn * item.quantity, 0);
  }

  getRequiredLeadHours(): LeadTimeHours {
    let maxLead: LeadTimeHours = 0;
    for (const item of this.items) {
      if (item.leadHours > maxLead) {
        maxLead = item.leadHours;
      }
    }
    return maxLead;
  }

  hasCustomOrLargeOrder(): boolean {
    return this.items.some((item) => item.kind === 'custom' || item.leadHours >= 48) || this.getSubtotalMxn() >= 800;
  }

  addVitrinaItem(item: VitrinaItem): void {
    const existingIndex = this.items.findIndex(
      (line) => line.kind === 'vitrina' && line.sourceId === item.id
    );
    if (existingIndex >= 0) {
      const existing = this.items[existingIndex];
      this.items[existingIndex] = { ...existing, quantity: existing.quantity + 1 };
    } else {
      this.items.push({
        lineId: `vitrina:${item.id}`,
        kind: 'vitrina',
        sourceId: item.id,
        name: item.name,
        summary: `${item.servings} · ${item.weightOrSize}`,
        unitPriceMxn: item.priceMxn,
        leadHours: item.leadHours,
        quantity: 1,
      });
    }
    this.emit();
  }

  decrementVitrinaItem(itemId: string): void {
    const existingIndex = this.items.findIndex(
      (line) => line.kind === 'vitrina' && line.sourceId === itemId
    );
    if (existingIndex < 0) return;
    const existing = this.items[existingIndex];
    if (existing.quantity <= 1) {
      this.items.splice(existingIndex, 1);
    } else {
      this.items[existingIndex] = { ...existing, quantity: existing.quantity - 1 };
    }
    this.emit();
  }

  addCustomCake(
    spec: CustomCakeSpec,
    unitPriceMxn: number,
    leadHours: 48 | 72
  ): OrderLineItem {
    this.customCounter += 1;
    const dedicationPart = spec.dedication.trim()
      ? ` · Dedicatoria: "${spec.dedication.trim()}"`
      : '';
    const line: OrderLineItem = {
      lineId: `custom:${spec.sizeId}:${this.customCounter}`,
      kind: 'custom',
      sourceId: `custom-${spec.sizeId}`,
      name: `Pastel a medida (${spec.guestsLabel} · ${spec.diameterLabel})`,
      summary: `${spec.spongeName} · ${spec.fillingName} · ${spec.frostingName}${dedicationPart}`,
      unitPriceMxn,
      leadHours,
      quantity: 1,
      customSpec: spec,
    };
    this.items.push(line);
    this.emit();
    return line;
  }

  updateQuantity(lineId: string, delta: number): void {
    const idx = this.items.findIndex((line) => line.lineId === lineId);
    if (idx < 0) return;
    const nextQty = this.items[idx].quantity + delta;
    if (nextQty <= 0) {
      this.items.splice(idx, 1);
    } else {
      this.items[idx] = { ...this.items[idx], quantity: nextQty };
    }
    this.emit();
  }

  removeLine(lineId: string): void {
    const next = this.items.filter((line) => line.lineId !== lineId);
    if (next.length !== this.items.length) {
      this.items = next;
      this.emit();
    }
  }

  clear(): void {
    if (this.items.length === 0) return;
    this.items = [];
    this.emit();
  }
}

export const orderStore = new OrderStore();
