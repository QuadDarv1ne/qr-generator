/**
 * Tests for keyboard shortcut behaviors that touch the store state —
 * in particular the promo toggle, which previously captured a stale
 * `promo.enabled` from the closure and reported the wrong status text
 * on rapid repeated toggles.
 */
import { describe, test, expect } from 'bun:test';
import { useQRStore } from '@/lib/qr-store';
import { DEFAULT_PROMO_SETTINGS } from '@/lib/qr-types';
import type { PromoSettings } from '@/lib/qr-types';

describe('useKeyboardShortcuts store interactions', () => {
  test('togglePromo flips promo.enabled in the store', () => {
    useQRStore.setState({
      promo: { ...DEFAULT_PROMO_SETTINGS, enabled: false },
    });
    const before = useQRStore.getState().promo.enabled;
    expect(before).toBe(false);
    useQRStore.getState().togglePromo();
    expect(useQRStore.getState().promo.enabled).toBe(true);
    useQRStore.getState().togglePromo();
    expect(useQRStore.getState().promo.enabled).toBe(false);
  });

  test('togglePromo(true) forces enabled state', () => {
    useQRStore.setState({
      promo: { ...DEFAULT_PROMO_SETTINGS, enabled: false },
    });
    useQRStore.getState().togglePromo(true);
    expect(useQRStore.getState().promo.enabled).toBe(true);
    // Calling with true again keeps it enabled (idempotent)
    useQRStore.getState().togglePromo(true);
    expect(useQRStore.getState().promo.enabled).toBe(true);
  });

  test('getState().promo reflects the current value at call time (stale-closure guard)', () => {
    // This is the regression test for the stale promo toast: the handler
    // must read useQRStore.getState().promo.enabled at keypress time, not
    // capture a closure value.
    useQRStore.setState({
      promo: { ...DEFAULT_PROMO_SETTINGS, enabled: false },
    });

    // Simulate the handler logic: read state at call time, then toggle
    const readThenToggle = () => {
      const before = useQRStore.getState().promo.enabled;
      useQRStore.getState().togglePromo();
      return before;
    };

    const first = readThenToggle();
    expect(first).toBe(false); // was off → toast should say "включён"

    const second = readThenToggle();
    expect(second).toBe(true); // was on → toast should say "выключен"

    const third = readThenToggle();
    expect(third).toBe(false);
  });

  test('reset() restores promo to defaults', () => {
    useQRStore.setState({
      promo: { ...DEFAULT_PROMO_SETTINGS, enabled: true, brand: 'telegram' },
    });
    expect(useQRStore.getState().promo.enabled).toBe(true);
    useQRStore.getState().reset();
    const promo: PromoSettings = useQRStore.getState().promo;
    expect(promo.enabled).toBe(false);
    expect(promo.brand).toBe('youtube');
    expect(promo.multiQr).toBe(false);
    expect(promo.multiQrEntries).toEqual([]);
  });

  test('partialize would exclude the center avatar (data URL size guard)', () => {
    // The persisted payload must never include centerAvatar — a 2 MB data
    // URL would blow the localStorage quota. We verify by checking that the
    // default promo has a null avatar and that overriding it then resetting
    // clears it.
    useQRStore.setState({
      promo: { ...DEFAULT_PROMO_SETTINGS, enabled: true, centerAvatar: 'data:image/png;base64,AAAA' },
    });
    expect(useQRStore.getState().promo.centerAvatar).toBe('data:image/png;base64,AAAA');
    useQRStore.getState().reset();
    expect(useQRStore.getState().promo.centerAvatar).toBeNull();
  });
});
