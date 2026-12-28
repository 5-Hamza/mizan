import type { BackupFile, Movement, MovementType, Product } from '../types/index.ts';
import { InventoryError } from './errors.ts';

const SQLITE_HEADER = 'SQLite format 3\0';

export function isSqliteFile(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 16) return false;
  return new TextDecoder().decode(bytes.subarray(0, 16)) === SQLITE_HEADER;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function expectString(value: unknown, label: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InventoryError(`${label} est manquant dans le fichier.`);
  }
  return value;
}

function expectOptionalString(value: unknown): string {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') throw new InventoryError('Un texte du fichier est illisible.');
  return value;
}

function expectInteger(value: unknown, label: string, minimum: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < minimum) {
    throw new InventoryError(`${label} est invalide dans le fichier.`);
  }
  return value;
}

function expectMoney(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new InventoryError(`${label} est invalide dans le fichier.`);
  }
  return value;
}

function expectNullableInteger(value: unknown, label: string): number | null {
  if (value === null) return null;
  return expectInteger(value, label, 0);
}

function parseProduct(value: unknown): Product {
  if (!isRecord(value)) throw new InventoryError('Un produit du fichier est illisible.');
  return {
    id: expectInteger(value.id, 'L’identifiant d’un produit', 1),
    name: expectString(value.name, 'Le nom d’un produit'),
    category: expectOptionalString(value.category),
    quantity: expectInteger(value.quantity, 'La quantité d’un produit', 0),
    unitPrice: expectMoney(value.unitPrice, 'Le prix d’un produit'),
    alertThreshold: expectNullableInteger(value.alertThreshold, 'Le seuil d’un produit'),
    createdAt: expectString(value.createdAt, 'La date d’un produit'),
    updatedAt: expectString(value.updatedAt, 'La date de mise à jour d’un produit'),
  };
}

function parseMovement(value: unknown): Movement {
  if (!isRecord(value)) throw new InventoryError('Un mouvement du fichier est illisible.');
  const type = value.type;
  if (type !== 'in' && type !== 'out') {
    throw new InventoryError('Le type d’un mouvement est invalide.');
  }
  const movementType: MovementType = type;
  const productId = value.productId;
  return {
    id: expectInteger(value.id, 'L’identifiant d’un mouvement', 1),
    productId:
      productId === null ? null : expectInteger(productId, 'Le produit d’un mouvement', 1),
    productName: expectString(value.productName, 'Le nom d’un mouvement'),
    type: movementType,
    quantityDelta: expectInteger(value.quantityDelta, 'La quantité d’un mouvement', Number.MIN_SAFE_INTEGER),
    quantityAfter: expectInteger(value.quantityAfter, 'Le stock après mouvement', 0),
    note: expectOptionalString(value.note),
    createdAt: expectString(value.createdAt, 'La date d’un mouvement'),
  };
}

function uniqueIds(ids: number[], label: string): void {
  if (new Set(ids).size !== ids.length) {
    throw new InventoryError(`Le fichier contient des ${label} en double.`);
  }
}

export function parseBackup(raw: string): BackupFile {
  let data: unknown;
  try {
    data = JSON.parse(raw.trim().replace(/^\uFEFF/, ''));
  } catch {
    throw new InventoryError('Ce JSON est invalide.');
  }
  if (!isRecord(data) || data.format !== 'mizan-stock' || data.version !== 1) {
    throw new InventoryError('Ce fichier n’est pas un export Mizan.');
  }
  if (!Array.isArray(data.products) || !Array.isArray(data.movements) || !isRecord(data.settings)) {
    throw new InventoryError('La structure de l’export est incomplète.');
  }

  const products = data.products.map(parseProduct);
  const movements = data.movements.map(parseMovement);
  uniqueIds(
    products.map((product) => product.id),
    'produits',
  );
  uniqueIds(
    movements.map((movement) => movement.id),
    'mouvements',
  );

  const settings = data.settings;
  return {
    format: 'mizan-stock',
    version: 1,
    exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : new Date().toISOString(),
    products,
    movements,
    settings: {
      zakatEnabled: settings.zakatEnabled === true,
      zakatRate: expectMoney(settings.zakatRate, 'Le taux de zakat'),
      nisabThreshold: expectMoney(settings.nisabThreshold, 'Le nisab'),
    },
  };
}

export function serializeBackup(backup: BackupFile): string {
  return JSON.stringify(backup, null, 2);
}
