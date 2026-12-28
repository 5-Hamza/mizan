export function accountNameFromPayload(data: unknown): string | null {
  if (!data || typeof data !== 'object' || !('name' in data)) return null;
  const name = (data as { name: unknown }).name;
  if (typeof name !== 'string') return null;
  const trimmed = name.trim();
  return trimmed.length > 0 ? trimmed : null;
}
