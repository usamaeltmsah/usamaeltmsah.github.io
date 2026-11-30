import { describe, expect, it } from 'vitest';
import { GOATCOUNTER_CODE, goatCounterEndpoint } from '../src/lib/analytics';

describe('goatCounterEndpoint', () => {
  it('builds the count URL for a site code', () => {
    expect(goatCounterEndpoint('usamafouad')).toBe('https://usamafouad.goatcounter.com/count');
    expect(goatCounterEndpoint('usama-fouad')).toBe('https://usama-fouad.goatcounter.com/count');
  });

  it('turns analytics off for an empty code', () => {
    expect(goatCounterEndpoint('')).toBeUndefined();
  });

  it('rejects codes that are not a GoatCounter subdomain', () => {
    for (const bad of ['Usama', 'usama.fouad', '-usama', 'usama-', 'a', 'https://x.goatcounter.com']) {
      expect(() => goatCounterEndpoint(bad), bad).toThrow(/Invalid GoatCounter code/);
    }
  });

  it('has a valid configured code', () => {
    expect(() => goatCounterEndpoint(GOATCOUNTER_CODE)).not.toThrow();
  });
});
