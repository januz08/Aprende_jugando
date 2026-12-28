import { detectPlatform } from '../platform/detect';
import { CapacitorVoiceService } from './capacitor-voice';
import { TauriVoiceService } from './tauri-voice';
import type { VoiceService } from './voice.interface';
import { WebSpeechVoiceService } from './web-voice';

let instance: VoiceService | null = null;

export function getVoiceService(): VoiceService {
  if (instance) return instance;
  const platform = detectPlatform();
  instance =
    platform === 'capacitor'
      ? new CapacitorVoiceService()
      : platform === 'tauri'
        ? new TauriVoiceService()
        : new WebSpeechVoiceService();
  return instance;
}

export * from './voice.interface';
