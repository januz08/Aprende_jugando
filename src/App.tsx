import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Home, Users } from 'lucide-react';
import type { AppDatabase, CategoryId, ChildProfile, ScreenId, Speaker } from './core/types';
import { clampLevel, createRound, finalizeRound, type RoundState } from './core/round-engine';
import { pick, rand } from './core/utils';
import { TEXTS } from './i18n/es-419';
import { audioService } from './services/audio/web-audio';
import { haptics } from './services/platform/haptics';
import { usePwaState } from './services/platform/pwa';
import { acquireWakeLock, releaseWakeLock } from './services/platform/wakelock';
import { loadDatabase, saveDatabase, saveDatabaseSync } from './services/storage/indexeddb';
import { validateImportedDb } from './services/storage/migration';
import {
  createDefaultDb,
  createProfile,
  hasProfileProgress,
  normalizeProfileName
} from './services/storage/schema';
import { pullSyncFromSupabase, pushSyncToSupabase } from './services/storage/sync';
import { getVoiceService, type VoiceInfo } from './services/voice';
import { ConfettiLayer, type ConfettiPiece } from './ui/components/Confetti';
import { ParentalGate } from './ui/components/ParentalGate';
import { OfflineIndicator, PWAInstallButton, UpdateBanner } from './ui/components/PwaPrompts';
import { StarIcon } from './ui/components/StarIcon';
import { UserSwitcherModal } from './ui/components/UserSwitcherModal';
import { GameScreen } from './ui/screens/GameScreen';
import { HomeScreen } from './ui/screens/HomeScreen';
import { IntroScreen } from './ui/screens/IntroScreen';
import { LabScreen } from './ui/screens/LabScreen';
import { ParentsScreen } from './ui/screens/ParentsScreen';
import { ResultScreen } from './ui/screens/ResultScreen';
import { RewardsScreen } from './ui/screens/RewardsScreen';

const CONFETTI_COLS = ['#ff6b5b', '#ffc93c', '#4d8dff', '#22b36a', '#8f63f5', '#ff6fae'];

export default function App() {
  const voiceSvc = useMemo(() => getVoiceService(), []);
  const pwa = usePwaState();

  const [db, setDb] = useState<AppDatabase>(() => createDefaultDb());
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState<ScreenId>('home');
  const [selectedCat, setSelectedCat] = useState<CategoryId | 'lab'>('contar');
  const [round, setRound] = useState<RoundState | null>(null);
  const [resultInfo, setResultInfo] = useState<{
    stars: 1 | 2 | 3;
    levelMessage: string;
  } | null>(null);
  const [greeted, setGreeted] = useState(false);
  const [voices, setVoices] = useState<VoiceInfo[]>([]);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  const [gateNums, setGateNums] = useState<[number, number] | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const confettiId = useRef(0);
  const latestDbRef = useRef<AppDatabase>(db);
  latestDbRef.current = db;

  const profile: ChildProfile =
    db.profiles.find((p) => p.id === db.activeProfileId) ?? db.profiles[0]!;

  useEffect(() => {
    void loadDatabase().then((data) => {
      setDb(data);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    const flush = () => {
      if (loaded) saveDatabaseSync(latestDbRef.current);
    };
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('beforeunload', flush);
    };
  }, [loaded]);

  useEffect(() => {
    audioService.setVolume(profile.sfxVolume);
  }, [profile.sfxVolume]);

  useEffect(() => {
    const root = document.documentElement;
    if (profile.theme === 'auto') {
      delete root.dataset.theme;
      root.classList.remove('dark');
    } else {
      root.dataset.theme = profile.theme;
      root.classList.toggle('dark', profile.theme === 'dark');
    }
  }, [profile.theme]);

  const refreshVoices = useCallback(async () => {
    if (!voiceSvc.isSupported()) {
      setVoiceWarning(TEXTS.voiceWarnUnsupported);
      return;
    }
    const list = await voiceSvc.getSpanishVoices();
    setVoices(list);
    const hasEs = await voiceSvc.hasSpanishVoice();
    setVoiceWarning(hasEs ? null : TEXTS.voiceWarnNoSpanish);
  }, [voiceSvc]);

  useEffect(() => {
    const t = window.setTimeout(() => void refreshVoices(), 800);
    const unsub = voiceSvc.onVoicesChanged(() => void refreshVoices());
    return () => {
      window.clearTimeout(t);
      unsub();
    };
  }, [voiceSvc, refreshVoices]);

  useEffect(() => {
    const activePlay = screen === 'game' || screen === 'intro' || screen === 'lab';
    if (activePlay) {
      void acquireWakeLock();
    } else {
      void releaseWakeLock();
    }

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        voiceSvc.stop();
        void releaseWakeLock();
      } else if (activePlay) {
        void acquireWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [screen, voiceSvc]);

  const persistDb = useCallback((next: AppDatabase) => {
    const stamped: AppDatabase = { ...next, savedAt: Date.now() };
    const withPending = stamped.sync?.enabled
      ? { ...stamped, sync: { ...stamped.sync, pendingPush: true } }
      : stamped;
    setDb(withPending);
    void saveDatabase(withPending);
  }, []);

  // Sincronización automática al recuperar conexión (Fase 6)
  useEffect(() => {
    if (!pwa.isOnline || !db.sync?.enabled || !db.sync.pendingPush) return;
    void pushSyncToSupabase(db)
      .then((ts) => {
        const synced: AppDatabase = {
          ...db,
          sync: { ...db.sync!, lastSyncAt: ts, pendingPush: false }
        };
        setDb(synced);
        void saveDatabase(synced);
      })
      .catch(() => {
        // Reintentará cuando vuelva a haber conexión estable
      });
  }, [pwa.isOnline, db]);

  const updateActiveProfile = useCallback(
    (patch: Partial<ChildProfile>) => {
      const nextProfiles = db.profiles.map((p) =>
        p.id === profile.id ? { ...p, ...patch, updatedAt: Date.now() } : p
      );
      persistDb({ ...db, profiles: nextProfiles });
    },
    [db, persistDb, profile.id]
  );

  const spawnConfetti = useCallback((count: number) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pieces: ConfettiPiece[] = Array.from({ length: count }, () => ({
      id: ++confettiId.current,
      left: rand(3, 97),
      color: pick(CONFETTI_COLS),
      delay: Math.random() * 0.35,
      dx: rand(-90, 90)
    }));
    setConfetti((prev) => [...prev, ...pieces]);
    window.setTimeout(() => {
      const ids = new Set(pieces.map((p) => p.id));
      setConfetti((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 2200);
  }, []);

  const speak = useCallback(
    (text: string, role: 'narrator' | 'mapi' | 'tito' = 'mapi') => {
      if (!profile.voice) return;
      voiceSvc.speak(text, {
        voiceName: profile.voiceName,
        volume: profile.voiceVolume,
        rate: role === 'tito' ? 0.9 : 0.86,
        pitch: role === 'tito' ? 0.8 : role === 'mapi' ? 0.72 : 0.75,
        role
      });
    },
    [profile.voice, profile.voiceName, profile.voiceVolume, voiceSvc]
  );

  const speakNow = useCallback(
    (
      text: string,
      onEnd?: () => void,
      rate = 0.86,
      role: 'narrator' | 'mapi' | 'tito' = 'mapi'
    ) => {
      voiceSvc.speak(text, {
        voiceName: profile.voiceName,
        volume: profile.voiceVolume || 1,
        rate,
        pitch: role === 'tito' ? 0.8 : role === 'mapi' ? 0.72 : 0.75,
        role,
        onEnd
      });
    },
    [profile.voiceName, profile.voiceVolume, voiceSvc]
  );

  const speakCharacter = useCallback(
    (text: string, who: Speaker, onEnd: () => void) => {
      if (!profile.voice) {
        window.setTimeout(onEnd, 1100 + text.length * 72);
        return;
      }
      voiceSvc.speak(text, {
        voiceName: profile.voiceName,
        volume: profile.voiceVolume,
        rate: who === 'c' ? 0.9 : 0.86,
        pitch: who === 'c' ? 0.8 : 0.72,
        role: who === 'c' ? 'tito' : 'mapi',
        onEnd
      });
    },
    [profile.voice, profile.voiceName, profile.voiceVolume, voiceSvc]
  );

  const prefetchIntro = useCallback(
    (lines: ReadonlyArray<readonly [Speaker, string]>) => {
      if (!profile.voice || profile.voiceName) return;
      voiceSvc.prefetch?.(
        lines.map(([who, text]) => ({
          text,
          role: who === 'c' ? 'tito' : 'mapi'
        }))
      );
    },
    [profile.voice, profile.voiceName, voiceSvc]
  );

  const startRound = (cat: CategoryId) => {
    audioService.unlock();
    setRound(createRound(cat, 8));
    setScreen('game');
  };

  const openCategory = (cat: CategoryId | 'lab') => {
    audioService.unlock();
    setSelectedCat(cat);
    if (!profile.intro) {
      if (cat === 'lab') setScreen('lab');
      else startRound(cat);
      return;
    }
    setScreen('intro');
  };

  const goHome = useCallback(() => {
    voiceSvc.stop();
    setRound(null);
    setResultInfo(null);
    setScreen('home');
  }, [voiceSvc]);

  const switchProfile = useCallback(
    (id: string) => {
      const target = db.profiles.find((p) => p.id === id);
      if (!target) return;
      voiceSvc.stop();
      setGreeted(false);
      setRound(null);
      setResultInfo(null);
      persistDb({ ...db, activeProfileId: id });
      if (screen !== 'parents') setScreen('home');
      if (target.voice && target.name) {
        voiceSvc.speak(`¡Hola, ${target.name}!`, {
          voiceName: target.voiceName,
          volume: target.voiceVolume,
          rate: 0.86,
          pitch: 0.72,
          role: 'mapi'
        });
      }
    },
    [db, persistDb, screen, voiceSvc]
  );

  const createAndActivateProfile = useCallback(
    (name: string, avatar: 'mapi' | 'tito') => {
      const targetKey = normalizeProfileName(name);
      const existing = db.profiles.find((p) => normalizeProfileName(p.name) === targetKey);
      if (existing) {
        setShowUserModal(false);
        switchProfile(existing.id);
        return;
      }
      const np = createProfile({ name: name.trim(), avatar });
      voiceSvc.stop();
      setGreeted(false);
      setRound(null);
      setResultInfo(null);
      persistDb({ ...db, activeProfileId: np.id, profiles: [...db.profiles, np] });
      setShowUserModal(false);
      setScreen('home');
      if (np.voice) {
        voiceSvc.speak(`¡Hola, ${np.name}! Toca un juego para empezar.`, {
          voiceName: np.voiceName,
          volume: np.voiceVolume,
          rate: 0.86,
          pitch: 0.72,
          role: 'mapi'
        });
      }
    },
    [db, persistDb, switchProfile, voiceSvc]
  );

  const deleteProfile = useCallback(
    (id: string) => {
      voiceSvc.stop();
      setGreeted(false);
      setRound(null);
      setResultInfo(null);
      const rest = db.profiles.filter((p) => p.id !== id);
      if (!rest.length) {
        const fresh = createProfile({ id: 'default' });
        persistDb({ ...db, activeProfileId: fresh.id, profiles: [fresh] });
        if (screen !== 'parents') setScreen('home');
        return;
      }
      const active = rest.some((p) => p.id === db.activeProfileId)
        ? db.activeProfileId
        : rest[0]!.id;
      persistDb({ ...db, activeProfileId: active, profiles: rest });
      if (screen !== 'parents' && id === db.activeProfileId) {
        setScreen('home');
      }
    },
    [db, persistDb, screen, voiceSvc]
  );

  const claimMission = useCallback(
    (claimKey: string, rewardStars: number, title: string) => {
      if (profile.claimedMissions.includes(claimKey)) return;
      haptics.success();
      audioService.win();
      spawnConfetti(36);
      updateActiveProfile({
        stars: profile.stars + rewardStars,
        claimedMissions: [...profile.claimedMissions, claimKey]
      });
      speak(`¡Reto cumplido: ${title}! Ganaste ${rewardStars} estrellas más.`);
    },
    [profile.claimedMissions, profile.stars, spawnConfetti, speak, updateActiveProfile]
  );

  if (!loaded) return null;

  return (
    <div onPointerDown={() => audioService.unlock()}>
      <header className="top">
        <span className="cloud" style={{ width: 140, height: 40, left: '8%', top: 18 }} />
        <span className="cloud" style={{ width: 90, height: 28, left: '55%', top: 52 }} />
        <svg width="58" height="58" viewBox="0 0 64 64" aria-hidden="true">
          <g stroke="#ffc93c" strokeWidth="4" strokeLinecap="round">
            <path d="M32 3v8M32 53v8M3 32h8M53 32h8M11.5 11.5l5.7 5.7M46.8 46.8l5.7 5.7M11.5 52.5l5.7-5.7M46.8 17.2l5.7-5.7" />
          </g>
          <circle cx="32" cy="32" r="16" fill="#ffc93c" />
          <circle cx="26" cy="29" r="2.2" fill="#1d2a44" />
          <circle cx="38" cy="29" r="2.2" fill="#1d2a44" />
          <path
            d="M25 36q7 6 14 0"
            stroke="#1d2a44"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
        <h1>{TEXTS.appTitle}</h1>
        <PWAInstallButton
          compact
          isInstallable={pwa.isInstallable}
          isInstalled={pwa.isInstalled}
          isIOS={pwa.isIOS}
          isAndroid={pwa.isAndroid}
          isWindows={pwa.isWindows}
          onInstall={pwa.promptInstall}
        />
        {screen !== 'home' && (
          <button type="button" className="chip" onClick={goHome}>
            <Home size={18} aria-hidden="true" />
            <span>{TEXTS.homeBtn}</span>
          </button>
        )}
        <button
          type="button"
          className="chip"
          aria-label={TEXTS.switchUserBtn}
          onClick={() => setShowUserModal(true)}
        >
          <span aria-hidden="true">{profile.avatar === 'tito' ? '🐭' : '🦝'}</span>
          <span>{profile.name || TEXTS.switchUserBtn}</span>
          <Users size={16} aria-hidden="true" />
        </button>
        <span className="chip" title={TEXTS.starsTitle}>
          <StarIcon size={20} /> <span>{profile.stars}</span>
        </span>
        <button
          type="button"
          className="chip"
          onClick={() => setGateNums([rand(4, 9), rand(4, 9)])}
        >
          {TEXTS.parentsBtn}
        </button>
      </header>

      <main className="wrap">
        {pwa.needRefresh && <UpdateBanner onUpdate={() => void pwa.updateApp()} />}

        {screen === 'home' && (
          <HomeScreen
            profile={profile}
            profiles={db.profiles}
            voiceWarning={voiceWarning}
            onSetName={(name) => {
              const targetKey = normalizeProfileName(name);
              const existing = db.profiles.find(
                (p) => p.id !== profile.id && normalizeProfileName(p.name) === targetKey
              );
              if (existing && !hasProfileProgress(profile)) {
                switchProfile(existing.id);
                return;
              }
              updateActiveProfile({ name });
              speak(`¡Hola, ${name}! Elige un juego.`);
            }}
            onSwitchProfile={switchProfile}
            onOpenUserModal={() => setShowUserModal(true)}
            onClaimMission={claimMission}
            onOpenRewards={() => setScreen('rewards')}
            onOpenCategory={openCategory}
          />
        )}

        {screen === 'intro' && (
          <IntroScreen
            cat={selectedCat}
            level={selectedCat === 'lab' ? 0 : clampLevel(profile, selectedCat)}
            childName={profile.name}
            accessory={profile.equippedAccessory}
            alreadyGreeted={greeted}
            voiceEnabled={profile.voice}
            voiceName={profile.voiceName}
            voiceVolume={profile.voiceVolume}
            onSpeakLine={speakCharacter}
            onPrefetchLines={prefetchIntro}
            onStopVoice={() => voiceSvc.stop()}
            onBack={() => {
              setGreeted(true);
              setScreen('home');
            }}
            onPlay={() => {
              setGreeted(true);
              if (selectedCat === 'lab') setScreen('lab');
              else startRound(selectedCat);
            }}
          />
        )}

        {screen === 'game' && round && (
          <GameScreen
            profile={profile}
            round={round}
            onSpeak={speak}
            onSpeakNow={speakNow}
            onPrefetchLines={prefetchIntro}
            onStopVoice={() => voiceSvc.stop()}
            onSoundOk={audioService.ok}
            onSoundBad={audioService.bad}
            onConfetti={spawnConfetti}
            onSaveProfile={() => {
              profile.updatedAt = Date.now();
              persistDb({ ...db });
            }}
            onQuit={() => setScreen('home')}
            onFinish={() => {
              const info = finalizeRound(profile, round);
              persistDb({ ...db });
              setResultInfo(info);
              setScreen('result');
            }}
          />
        )}

        {screen === 'result' && round && resultInfo && (
          <ResultScreen
            childName={profile.name}
            accessory={profile.equippedAccessory}
            round={round}
            stars={resultInfo.stars}
            levelMessage={resultInfo.levelMessage}
            onSoundWin={audioService.win}
            onConfetti={spawnConfetti}
            onSpeak={speak}
            onAgain={() => startRound(round.cat)}
            onRewards={() => setScreen('rewards')}
            onHome={() => setScreen('home')}
          />
        )}

        {screen === 'lab' && (
          <LabScreen
            profile={profile}
            onSpeak={speak}
            onStopVoice={() => voiceSvc.stop()}
            onSoundOk={audioService.ok}
            onConfetti={spawnConfetti}
            onDiscover={(key) => updateActiveProfile({ found: [...profile.found, key] })}
            onExit={() => setScreen('home')}
          />
        )}

        {screen === 'rewards' && (
          <RewardsScreen
            profile={profile}
            onEquipAccessory={(equippedAccessory) => updateActiveProfile({ equippedAccessory })}
            onSoundOk={audioService.ok}
            onConfetti={spawnConfetti}
            onSpeak={speak}
            onBack={() => setScreen('home')}
          />
        )}

        {screen === 'parents' && (
          <ParentsScreen
            db={db}
            profile={profile}
            voices={voices}
            isInstallable={pwa.isInstallable}
            isInstalled={pwa.isInstalled}
            isIOS={pwa.isIOS}
            isAndroid={pwa.isAndroid}
            isWindows={pwa.isWindows}
            onInstallApp={pwa.promptInstall}
            onBack={() => setScreen('home')}
            onUpdateProfile={updateActiveProfile}
            onCreateProfile={(name, avatar) => {
              const existing = db.profiles.find(
                (p) => normalizeProfileName(p.name) === normalizeProfileName(name)
              );
              if (existing) {
                switchProfile(existing.id);
                return;
              }
              const np = createProfile({ name: name.trim(), avatar });
              persistDb({ ...db, activeProfileId: np.id, profiles: [...db.profiles, np] });
            }}
            onSwitchProfile={switchProfile}
            onDeleteProfile={deleteProfile}
            onResetHistory={() => updateActiveProfile({ hist: [] })}
            onResetProfile={() =>
              updateActiveProfile({ stats: {}, hist: [], stars: 0, found: [], claimedMissions: [] })
            }
            onExportJson={() => {
              const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
              const a = document.createElement('a');
              a.href = URL.createObjectURL(blob);
              a.download = `aprendo-jugando-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(a.href);
            }}
            onImportJson={async (file) => {
              const imported = validateImportedDb(JSON.parse(await file.text()));
              persistDb({ ...imported, sync: db.sync });
            }}
            onTestVoice={() => {
              voiceSvc.speak(
                '¡Hola, amiguito! Soy Mapi, el mapache. ¡Vamos a contar, jugar con letras y aprender colores!',
                {
                  voiceName: profile.voiceName,
                  volume: profile.voiceVolume,
                  rate: 0.86,
                  pitch: 0.72,
                  role: 'mapi',
                  onEnd: () => {
                    voiceSvc.speak('¡Y yo soy Tito! Si te equivocas, no pasa nada. ¡Yo te ayudo!', {
                      voiceName: profile.voiceName,
                      volume: profile.voiceVolume,
                      rate: 0.9,
                      pitch: 0.8,
                      role: 'tito'
                    });
                  }
                }
              );
            }}
            onConfigureSync={(sync) => persistDb({ ...db, sync })}
            onPushSync={async () => {
              const ts = await pushSyncToSupabase(db);
              const synced: AppDatabase = {
                ...db,
                sync: { ...db.sync!, lastSyncAt: ts, pendingPush: false }
              };
              setDb(synced);
              void saveDatabase(synced);
              return 'Respaldo subido correctamente.';
            }}
            onPullSync={async () => {
              const next = await pullSyncFromSupabase(db);
              setDb(next);
              void saveDatabase(next);
              return 'Respaldo descargado correctamente.';
            }}
          />
        )}
      </main>

      {gateNums && (
        <ParentalGate
          a={gateNums[0]}
          b={gateNums[1]}
          onSuccess={() => {
            setGateNums(null);
            setScreen('parents');
          }}
          onClose={() => setGateNums(null)}
        />
      )}

      {showUserModal && (
        <UserSwitcherModal
          profiles={db.profiles}
          activeProfileId={profile.id}
          onSelect={switchProfile}
          onCreate={createAndActivateProfile}
          onDelete={deleteProfile}
          onClose={() => setShowUserModal(false)}
        />
      )}

      <OfflineIndicator isOnline={pwa.isOnline} />
      <ConfettiLayer pieces={confetti} />
    </div>
  );
}
