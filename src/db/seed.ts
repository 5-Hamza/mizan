import type { ProductInput } from '../types/index.ts';

/** Inventaire d'exemple, sous le nisab par défaut (6 000 €), avec des alertes visibles. */
export function buildExampleProducts(createdAt: string): ProductInput[] {
  return [
    {
      name: 'Huile d’argan 200 ml',
      category: 'Cosmétiques',
      quantity: 24,
      unitPrice: 18.5,
      alertThreshold: 6,
      createdAt,
    },
    {
      name: 'Savon noir',
      category: 'Cosmétiques',
      quantity: 8,
      unitPrice: 6.9,
      alertThreshold: 10,
      createdAt,
    },
    {
      name: 'Miel de jujubier',
      category: 'Épicerie',
      quantity: 15,
      unitPrice: 14,
      alertThreshold: 4,
      createdAt,
    },
    {
      name: 'Dattes Medjool',
      category: 'Épicerie',
      quantity: 0,
      unitPrice: 12.5,
      alertThreshold: 5,
      createdAt,
    },
    {
      name: 'Tissu lin lavé',
      category: 'Textile',
      quantity: 32,
      unitPrice: 22,
      alertThreshold: 8,
      createdAt,
    },
    {
      name: 'Encens oud',
      category: 'Maison',
      quantity: 3,
      unitPrice: 45,
      alertThreshold: 4,
      createdAt,
    },
  ];
}
