import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { GoogleGenAI } from '@google/genai';

type VoiceRole = 'narrator' | 'mapi' | 'tito';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const rawApiKey = process.env.GEMINI_API_KEY?.trim() ?? '';
const validEnvKey = rawApiKey && rawApiKey !== 'MY_GEMINI_API_KEY' ? rawApiKey : '';

// TTS 3.8 requires v1beta; module-scope shared client.
const audioAi = validEnvKey
  ? new GoogleGenAI({
      apiKey: validEnvKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    })
  : null;

const ROLE_CONFIG: Record<VoiceRole, { voice: string; style: string }> = {
  narrator: {
    voice: 'Charon',
    style:
      'Voz masculina cálida, un poco ronquita pero muy limpia, clara y cariñosa en español latinoamericano, hablando despacito a un niño de 5 años. Cuando digas sílabas, vocales, letras o palabras separadas en pedacitos, pronúncialas fuerte, pausado y con consonantes bien marcadas, sin susurrar ni raspar.'
  },
  mapi: {
    voice: 'Charon',
    style:
      'Voz masculina grave, ronquita, aterciopelada y muy simpática en español latinoamericano, como un mapache explorador cariñoso hablando despacio a un niño de 5 años que no sabe leer. Articula con total nitidez cada vocal, letra, sílaba y palabra en pedacitos, sin comerte sonidos ni susurrar.'
  },
  tito: {
    voice: 'Fenrir',
    style:
      'Voz masculina alegre, un poco ronquita y chispeante en español latinoamericano, como una zarigüeya simpática explicando con paciencia y entusiasmo a un niño de 5 años. Pronuncia con claridad absoluta cada sílaba, vocal y letra (sin voz rasposa excesiva sobre sonidos cortos) para que se entienda perfecto.'
  }
};

const MAX_CACHE_ENTRIES = 500;
const TTS_CACHE_VERSION = 'v3-silabas';
const ttsCache = new Map<string, { data: Buffer; mimeType: string }>();

function getCached(key: string): { data: Buffer; mimeType: string } | undefined {
  const hit = ttsCache.get(key);
  if (!hit) return undefined;
  ttsCache.delete(key);
  ttsCache.set(key, hit);
  return hit;
}

function setCached(key: string, value: { data: Buffer; mimeType: string }): void {
  if (ttsCache.has(key)) ttsCache.delete(key);
  ttsCache.set(key, value);
  if (ttsCache.size > MAX_CACHE_ENTRIES) {
    const oldest = ttsCache.keys().next().value;
    if (oldest !== undefined) ttsCache.delete(oldest);
  }
}

async function createServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/tts/status', (_req, res) => {
    res.json({ neuralAvailable: Boolean(audioAi) });
  });

  app.post('/api/tts', async (req, res) => {
    if (!audioAi) {
      res.status(503).json({ error: 'Servicio de voz neuronal no configurado.' });
      return;
    }

    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const roleRaw = req.body?.role;
    const role: VoiceRole =
      roleRaw === 'mapi' || roleRaw === 'tito' || roleRaw === 'narrator' ? roleRaw : 'narrator';

    if (!rawText || rawText.length > 400) {
      res.status(400).json({ error: 'Texto inválido para narración.' });
      return;
    }

    const cacheKey = `${TTS_CACHE_VERSION}::${role}::${rawText}`;
    const cached = getCached(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', cached.mimeType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(cached.data);
      return;
    }

    try {
      const cfg = ROLE_CONFIG[role];
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: rawText,
            annotations: [
              {
                type: 'speech_metadata',
                style: cfg.style
              }
            ]
          }
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'es-MX',
              voice: cfg.voice
            }
          ]
        },
        store: false
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'No se recibió audio del servicio.' });
        return;
      }

      const buf = Buffer.from(audio.data, 'base64');
      const mimeType = audio.mime_type || 'audio/wav';
      setCached(cacheKey, { data: buf, mimeType });

      res.setHeader('Content-Type', mimeType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(buf);
    } catch (err) {
      const e = err as { status?: unknown; message?: unknown };
      console.error('[TTS]', e.status, e.message);
      const status = typeof e.status === 'number' ? e.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: 'No se pudo generar voz neuronal en este momento.'
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false
      },
      appType: 'spa'
    });
    // Vite 8 injects /@vite/client and still tries to open a WebSocket to port
    // 24678 in middlewareMode even with hmr: false and ws: false.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) {
          next();
          return;
        }
        const patched = result.code
          .replace('async connect(handlers) {', 'async connect(handlers) { return;')
          .replace('await wsTransport.disconnect();', 'return;')
          .replace('wsTransport.send(data);', 'return;');
        res.setHeader('Content-Type', 'application/javascript');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(patched);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build no encontrado.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aprendo Jugando listo en puerto ${PORT}`);
  });
}

void createServer();
