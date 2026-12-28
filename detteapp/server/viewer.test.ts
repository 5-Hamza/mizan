import { describe, expect, it } from 'vitest';
import { personLabel, viewerBody } from './viewer.ts';

describe('viewer', () => {
  it('returns only the display name of the local viewer', async () => {
    const body = await viewerBody({ headers: {} });
    expect(body).toEqual({ name: 'Dev Viewer' });
    expect(Object.keys(body)).toEqual(['name']);
  });

  it('uses the email when a person has no display name', () => {
    expect(personLabel('person', '  ', 'ada@example.com')).toBe('ada@example.com');
    expect(personLabel('person', 'Ada', 'ada@example.com')).toBe('Ada');
    expect(personLabel('key', 'script', '')).toBeNull();
  });
});
