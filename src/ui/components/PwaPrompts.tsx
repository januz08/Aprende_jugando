import { useEffect, useState } from 'react';
import { Download, Monitor, Smartphone, X } from 'lucide-react';
import { TEXTS } from '../../i18n/es-419';

export function UpdateBanner({ onUpdate }: { onUpdate: () => void }) {
  return (
    <div
      className="tip"
      role="status"
      style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}
    >
      <span style={{ flex: 1, fontWeight: 600 }}>{TEXTS.pwa.updateReady}</span>
      <button type="button" className="btn" onClick={onUpdate}>
        {TEXTS.pwa.updateBtn}
      </button>
    </div>
  );
}

export function OfflineIndicator({ isOnline }: { isOnline: boolean }) {
  if (isOnline) return null;
  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-500 px-3.5 py-2 text-sm font-semibold text-slate-950 shadow-lg"
    >
      <span className="h-2.5 w-2.5 rounded-full bg-slate-950" aria-hidden="true" />
      <span>{TEXTS.pwa.offlineReady}</span>
    </div>
  );
}

type GuidePlatform = 'android' | 'windows' | 'ios';

export function PWAInstallButton({
  isInstallable,
  isInstalled = false,
  isIOS,
  isAndroid = false,
  isWindows = false,
  onInstall,
  compact = false
}: {
  isInstallable: boolean;
  isInstalled?: boolean;
  isIOS: boolean;
  isAndroid?: boolean;
  isWindows?: boolean;
  onInstall: () => Promise<boolean>;
  compact?: boolean;
}) {
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showGuide]);

  if (isInstalled) return null;

  const order: GuidePlatform[] = isIOS
    ? ['ios', 'android', 'windows']
    : isAndroid
      ? ['android', 'windows', 'ios']
      : isWindows
        ? ['windows', 'android', 'ios']
        : ['android', 'windows', 'ios'];

  const sections: Record<
    GuidePlatform,
    { title: string; icon: 'phone' | 'pc'; steps: string[]; active: boolean }
  > = {
    android: {
      title: TEXTS.pwa.androidTitle,
      icon: 'phone',
      steps: [TEXTS.pwa.androidStep1, TEXTS.pwa.androidStep2, TEXTS.pwa.androidStep3],
      active: isAndroid
    },
    windows: {
      title: TEXTS.pwa.windowsTitle,
      icon: 'pc',
      steps: [TEXTS.pwa.windowsStep1, TEXTS.pwa.windowsStep2, TEXTS.pwa.windowsStep3],
      active: isWindows
    },
    ios: {
      title: TEXTS.pwa.iosTitle,
      icon: 'phone',
      steps: [TEXTS.pwa.iosStep1, TEXTS.pwa.iosStep2],
      active: isIOS
    }
  };

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await onInstall();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        className={compact ? 'chip' : 'btn alt'}
        onClick={() => void handleClick()}
      >
        <Download size={18} aria-hidden="true" />
        <span>{TEXTS.pwa.installBtn}</span>
      </button>

      {showGuide && (
        <div
          className="modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="installGuideTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="card install-modal">
            <div className="install-modal-head">
              <div>
                <h3 id="installGuideTitle">{TEXTS.pwa.guideTitle}</h3>
                <p className="sub">{TEXTS.pwa.guideSub}</p>
              </div>
              <button
                type="button"
                className="install-close"
                aria-label={TEXTS.parents.close}
                onClick={() => setShowGuide(false)}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            {isInstallable && (
              <button
                type="button"
                className="btn go"
                style={{ width: '100%', fontSize: 18, marginBottom: 12 }}
                onClick={() => {
                  void onInstall().then((ok) => {
                    if (ok) setShowGuide(false);
                  });
                }}
              >
                <Download size={20} aria-hidden="true" />
                <span>{TEXTS.pwa.installBtn}</span>
              </button>
            )}

            <div className="install-sections">
              {order.map((key) => {
                const sec = sections[key];
                return (
                  <div key={key} className={`install-sec${sec.active ? ' is-current' : ''}`}>
                    <h4>
                      {sec.icon === 'pc' ? (
                        <Monitor size={18} aria-hidden="true" />
                      ) : (
                        <Smartphone size={18} aria-hidden="true" />
                      )}
                      <span>{sec.title}</span>
                    </h4>
                    <ul>
                      {sec.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className="btn"
              style={{ width: '100%', marginTop: 14 }}
              onClick={() => setShowGuide(false)}
            >
              {TEXTS.parents.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
