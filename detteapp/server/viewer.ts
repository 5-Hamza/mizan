import { getIdentity, type IdentityRequest } from '../cursor/identity.js';

/** A person's display name, or their email when the session has no name. A key stays null. */
export function personLabel(kind: string, name: string, email: string): string | null {
  if (kind !== 'person') return null;
  const label = name.trim() || email.trim();
  return label.length > 0 ? label : null;
}

export async function viewerBody(request: IdentityRequest): Promise<{ name: string | null }> {
  const identity = await getIdentity(request);
  if (!identity.verified) return { name: null };
  return { name: personLabel(identity.kind, identity.name, identity.email) };
}
