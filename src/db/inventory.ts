import type { ProductInput, ZakatSettings } from '../types/index.ts';
import { hasFieldErrors, validateProductInput } from '../utils/validation.ts';
import { todayDateInput } from '../utils/formatters.ts';
import { mutate } from './database.ts';
import { InventoryError } from './errors.ts';
import { insertMovement } from './repositories/movementRepository.ts';
import {
  deleteProduct,
  findProduct,
  insertProduct,
  listProducts,
  updateProduct,
} from './repositories/productRepository.ts';
import { readZakatSettings, writeZakatSettings } from './repositories/settingsRepository.ts';
import { buildExampleProducts } from './seed.ts';

function assertValidProduct(input: ProductInput): void {
  const errors = validateProductInput(input);
  if (hasFieldErrors(errors)) {
    const message = Object.values(errors).find((value) => typeof value === 'string');
    throw new InventoryError(message ?? 'Le formulaire contient des erreurs.');
  }
}

export async function createProduct(input: ProductInput): Promise<void> {
  assertValidProduct(input);
  await mutate((db) => {
    const id = insertProduct(db, input);
    insertMovement(db, {
      productId: id,
      productName: input.name.trim(),
      type: 'in',
      quantityDelta: input.quantity,
      quantityAfter: input.quantity,
      note: 'Création du produit',
    });
  }, 'Impossible d’ajouter le produit.');
}

export async function updateProductDetails(id: number, input: ProductInput): Promise<void> {
  assertValidProduct(input);
  await mutate((db) => {
    const previous = findProduct(db, id);
    if (!previous) throw new InventoryError('Ce produit est introuvable.');
    updateProduct(db, id, input);
    const delta = input.quantity - previous.quantity;
    if (delta !== 0) {
      insertMovement(db, {
        productId: id,
        productName: input.name.trim(),
        type: delta > 0 ? 'in' : 'out',
        quantityDelta: delta,
        quantityAfter: input.quantity,
        note: 'Ajustement via la fiche produit',
      });
    }
  }, 'Impossible de modifier le produit.');
}

export async function removeProduct(id: number): Promise<void> {
  await mutate((db) => {
    const previous = findProduct(db, id);
    if (!previous) throw new InventoryError('Ce produit est introuvable.');
    deleteProduct(db, id);
    insertMovement(db, {
      productId: id,
      productName: previous.name,
      type: 'out',
      quantityDelta: -previous.quantity,
      quantityAfter: 0,
      note: 'Suppression du produit',
    });
  }, 'Impossible de supprimer le produit.');
}

export async function adjustStock(
  productId: number,
  direction: 'in' | 'out',
  quantity: number,
  note: string,
): Promise<void> {
  await mutate((db) => {
    const product = findProduct(db, productId);
    if (!product) throw new InventoryError('Ce produit est introuvable.');
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new InventoryError('Indiquez une quantité entière supérieure à zéro.');
    }
    if (direction === 'out' && quantity > product.quantity) {
      throw new InventoryError(`La sortie dépasse le stock disponible (${product.quantity}).`);
    }
    const delta = direction === 'in' ? quantity : -quantity;
    const nextQuantity = product.quantity + delta;
    updateProduct(db, productId, {
      name: product.name,
      category: product.category,
      quantity: nextQuantity,
      unitPrice: product.unitPrice,
      alertThreshold: product.alertThreshold,
      createdAt: product.createdAt,
    });
    const trimmed = note.trim();
    insertMovement(db, {
      productId,
      productName: product.name,
      type: direction,
      quantityDelta: delta,
      quantityAfter: nextQuantity,
      note: trimmed.length > 0 ? trimmed : direction === 'in' ? 'Entrée de stock' : 'Sortie de stock',
    });
  }, 'Impossible d’enregistrer le mouvement.');
}

export async function loadExampleInventory(): Promise<void> {
  await mutate((db) => {
    if (listProducts(db).length > 0) {
      throw new InventoryError('L’inventaire contient déjà des produits.');
    }
    for (const input of buildExampleProducts(todayDateInput())) {
      const id = insertProduct(db, input);
      insertMovement(db, {
        productId: id,
        productName: input.name,
        type: 'in',
        quantityDelta: input.quantity,
        quantityAfter: input.quantity,
        note: 'Inventaire d’exemple',
      });
    }
  }, 'Impossible de charger l’exemple.');
}

export async function saveZakatSettings(patch: Partial<ZakatSettings>): Promise<void> {
  await mutate((db) => {
    const current = readZakatSettings(db);
    writeZakatSettings(db, { ...current, ...patch });
  }, 'Impossible d’enregistrer les réglages de zakat.');
}
