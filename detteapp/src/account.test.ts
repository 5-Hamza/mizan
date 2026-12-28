import { describe, expect, it } from 'vitest';
import { accountNameFromPayload } from './account.ts';

describe('accountNameFromPayload', () => {
  it('keeps a trimmed display name', () => {
    expect(accountNameFromPayload({ name: '  Awa  ' })).toBe('Awa');
  });

  it('ignores an empty or missing name', () => {
    expect(accountNameFromPayload({ name: '   ' })).toBeNull();
    expect(accountNameFromPayload({ name: null })).toBeNull();
    expect(accountNameFromPayload({})).toBeNull();
    expect(accountNameFromPayload(null)).toBeNull();
  });
});
