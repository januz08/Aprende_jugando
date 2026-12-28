import { describe, expect, it } from 'vitest';
import { pickBestSpanishVoice } from '../../src/services/voice/voice.interface';

describe('Selección de voces naturales en español latinoamericano', () => {
  it('prioriza voces naturales de Latinoamérica sobre voces robóticas o de España', () => {
    const voices = [
      { name: 'eSpeak Spanish', lang: 'es-MX', localService: true },
      { name: 'Microsoft Helena Desktop', lang: 'es-ES', localService: true },
      { name: 'Microsoft Dalia Online (Natural)', lang: 'es-MX', localService: false },
      { name: 'Microsoft Jorge Online (Natural)', lang: 'es-MX', localService: false },
      { name: 'Microsoft Alonso Online (Natural)', lang: 'es-US', localService: false }
    ];

    const narrator = pickBestSpanishVoice(voices, undefined, 'narrator');
    const mapi = pickBestSpanishVoice(voices, undefined, 'mapi');
    const tito = pickBestSpanishVoice(voices, undefined, 'tito');

    expect(narrator?.name).toBe('Microsoft Dalia Online (Natural)');
    expect(mapi?.name).toBe('Microsoft Jorge Online (Natural)');
    expect(tito?.name).toBe('Microsoft Alonso Online (Natural)');
  });

  it('respeta la voz preferida por padres cuando está disponible', () => {
    const voices = [
      { name: 'Paulina', lang: 'es-MX', localService: true },
      { name: 'Salomé', lang: 'es-CO', localService: false }
    ];
    expect(pickBestSpanishVoice(voices, 'Salomé')?.name).toBe('Salomé');
  });
});
