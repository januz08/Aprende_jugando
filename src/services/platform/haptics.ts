import { detectPlatform } from './detect';

type CapacitorHapticsPlugin = {
  impact?: (opts: { style: 'LIGHT' | 'MEDIUM' | 'HEAVY' }) => Promise<void>;
  notification?: (opts: { type: 'SUCCESS' | 'WARNING' | 'ERROR' }) => Promise<void>;
};

function getNativeHaptics(): CapacitorHapticsPlugin | null {
  if (detectPlatform() !== 'capacitor') return null;
  const win = window as unknown as {
    Capacitor?: { Plugins?: { Haptics?: CapacitorHapticsPlugin } };
  };
  return win.Capacitor?.Plugins?.Haptics ?? null;
}

export const haptics = {
  tap(): void {
    const native = getNativeHaptics();
    if (native?.impact) {
      void native.impact({ style: 'LIGHT' }).catch(() => {});
      return;
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(10);
    }
  },
  success(): void {
    const native = getNativeHaptics();
    if (native?.notification) {
      void native.notification({ type: 'SUCCESS' }).catch(() => {});
      return;
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([14, 40, 20]);
    }
  },
  gentleError(): void {
    const native = getNativeHaptics();
    if (native?.notification) {
      void native.notification({ type: 'WARNING' }).catch(() => {});
      return;
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(25);
    }
  }
};
