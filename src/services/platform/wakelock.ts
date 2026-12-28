import { detectPlatform } from './detect';

let sentinel: WakeLockSentinel | null = null;

interface CapacitorKeepAwakePlugin {
  keepAwake?: () => Promise<void>;
  allowSleep?: () => Promise<void>;
}

function getCapacitorKeepAwake(): CapacitorKeepAwakePlugin | null {
  const w = window as unknown as {
    Capacitor?: { Plugins?: { KeepAwake?: CapacitorKeepAwakePlugin } };
  };
  return w.Capacitor?.Plugins?.KeepAwake ?? null;
}

export async function acquireWakeLock(): Promise<void> {
  try {
    if (detectPlatform() === 'capacitor') {
      await getCapacitorKeepAwake()?.keepAwake?.();
      return;
    }
    if ('wakeLock' in navigator && !sentinel) {
      sentinel = await navigator.wakeLock.request('screen');
      sentinel.addEventListener('release', () => {
        sentinel = null;
      });
    }
  } catch {
    // Algunos navegadores requieren interacción reciente o están en segundo plano
  }
}

export async function releaseWakeLock(): Promise<void> {
  try {
    if (detectPlatform() === 'capacitor') {
      await getCapacitorKeepAwake()?.allowSleep?.();
      return;
    }
    if (sentinel) {
      await sentinel.release();
      sentinel = null;
    }
  } catch {
    // ignore
  }
}
