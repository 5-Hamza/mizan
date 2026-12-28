export class InventoryError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'InventoryError';
  }
}

export function toErrorMessage(error: unknown): string {
  if (error instanceof InventoryError) return error.message;
  if (error instanceof Error && error.message.trim().length > 0) return error.message;
  return 'Une erreur inattendue est survenue.';
}
