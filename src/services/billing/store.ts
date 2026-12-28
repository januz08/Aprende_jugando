import { detectPlatform, isIosDevice } from '../platform/detect';

export interface StoreProduct {
  id: string;
  title: string;
  description: string;
  priceLabel: string;
  recommended?: boolean;
}

export interface StoreEntitlement {
  isPro: boolean;
  source: 'web-full' | 'appstore' | 'playstore' | 'desktop';
  productId?: string;
}

export const STORE_PRODUCTS: readonly StoreProduct[] = [
  {
    id: 'aprendo.familia.anual',
    title: 'Pase Familiar Anual',
    description: 'Incluye 7 días de prueba gratis, hasta 6 perfiles y actualizaciones continuas.',
    priceLabel: '$19.99 USD / año',
    recommended: true
  },
  {
    id: 'aprendo.familia.unica',
    title: 'Compra Única Para Siempre',
    description: 'Un solo pago sin renovaciones. Ideal para escuelas y familias.',
    priceLabel: '$29.99 USD · pago único'
  }
];

type NativePurchasesPlugin = {
  purchaseProduct?: (opts: { productIdentifier: string }) => Promise<{ activeEntitlement?: boolean }>;
  restorePurchases?: () => Promise<{ activeEntitlement?: boolean }>;
};

function getNativePurchases(): NativePurchasesPlugin | null {
  if (detectPlatform() !== 'capacitor') return null;
  const win = window as unknown as {
    Capacitor?: { Plugins?: { Purchases?: NativePurchasesPlugin } };
  };
  return win.Capacitor?.Plugins?.Purchases ?? null;
}

export function getStoreEntitlement(): StoreEntitlement {
  const platform = detectPlatform();
  if (platform === 'capacitor') {
    return { isPro: true, source: isIosDevice() ? 'appstore' : 'playstore' };
  }
  if (platform === 'tauri') {
    return { isPro: true, source: 'desktop' };
  }
  return { isPro: true, source: 'web-full' };
}

export async function restoreNativePurchases(): Promise<string> {
  const purchases = getNativePurchases();
  if (!purchases?.restorePurchases) {
    return 'En la versión web todas las actividades ya están desbloqueadas. En iOS/Android conecta RevenueCat/StoreKit.';
  }
  const res = await purchases.restorePurchases();
  return res.activeEntitlement
    ? 'Compras restauradas correctamente.'
    : 'No se encontraron compras previas en esta cuenta.';
}
