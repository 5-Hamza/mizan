export interface Product {
  id: number;
  name: string;
  category: string;
  quantity: number;
  unitPrice: number;
  alertThreshold: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  name: string;
  category: string;
  quantity: number;
  unitPrice: number;
  alertThreshold: number | null;
  createdAt: string;
}

export type MovementType = 'in' | 'out';

export interface Movement {
  id: number;
  productId: number | null;
  productName: string;
  type: MovementType;
  quantityDelta: number;
  quantityAfter: number;
  note: string;
  createdAt: string;
}

export interface MovementInput {
  productId: number | null;
  productName: string;
  type: MovementType;
  quantityDelta: number;
  quantityAfter: number;
  note: string;
}

export interface ZakatSettings {
  enabled: boolean;
  ratePercent: number;
  nisab: number;
}

export interface StockTotals {
  productCount: number;
  totalQuantity: number;
  totalValue: number;
}

export interface StockLine {
  quantity: number;
  unitPrice: number;
}

export interface ZakatInput {
  enabled: boolean;
  stockValue: number;
  ratePercent: number;
  nisab: number;
}

export interface ZakatResult {
  enabled: boolean;
  stockValue: number;
  ratePercent: number;
  nisab: number;
  nisabReached: boolean;
  amount: number;
}

export interface BackupSettings {
  zakatEnabled: boolean;
  zakatRate: number;
  nisabThreshold: number;
}

export interface BackupFile {
  format: 'mizan-stock';
  version: 1;
  exportedAt: string;
  products: Product[];
  movements: Movement[];
  settings: BackupSettings;
}
