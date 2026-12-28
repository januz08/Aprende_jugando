export const TEXTS = {
  appTitle: 'Aprendo Jugando',
  homeBtn: 'Inicio',
  switchUserBtn: 'Cambiar usuario',
  parentsBtn: 'Padres',
  starsTitle: 'Estrellas ganadas',
  welcomePrompt: '¿Cómo se llama quien va a jugar?',
  welcomePlaceholder: 'Nombre del niño o la niña',
  welcomeOk: '¡Listo!',
  helloGeneric: '¡Hola!',
  helloName: (name: string) => `¡Hola, ${name}!`,
  todayNone: '¿A qué jugamos hoy?',
  todayCount: (n: number) =>
    `Hoy llevas ${n} ${n === 1 ? 'ronda' : 'rondas'}. ¡Sigue así!`,
  quit: '← Salir',
  back: '← Volver',
  skip: 'Saltar',
  listenAgain: 'Escuchar otra vez',
  playBtn: '¡A jugar!',
  playAgain: 'Jugar otra vez',
  chooseAnother: 'Elegir otro juego',
  freePlaySub: 'Mezclar pinturas · juego libre',
  tryAgainText: '¡Casi! Mira bien, cambiamos las opciones',
  tryAgainSay: '¡Casi! Intenta otra vez. Mira bien las nuevas opciones.',
  secondWrong: (shown: string) => `La respuesta es ${shown}. ¡La próxima te sale!`,
  secondWrongSay: (spoken: string, extra?: string) =>
    `La respuesta es ${spoken}. ${extra ?? ''} ¡La próxima te sale!`,
  cheers: [
    '¡Muy bien!',
    '¡Excelente!',
    '¡Eres genial!',
    '¡Súper!',
    '¡Lo lograste!',
    '¡Bravo!',
    '¡Qué inteligente!'
  ],
  starMsgs: {
    3: '¡Perfecto! Eres una estrella.',
    2: '¡Muy bien hecho!',
    1: '¡Buen trabajo! Practicando se aprende.'
  },
  pwa: {
    installBtn: 'Instalar app',
    guideTitle: 'Instalar Aprendo Jugando',
    guideSub: 'Funciona sin internet y se abre como una app normal.',
    androidTitle: 'Android (Chrome)',
    androidStep1: '1. Abre esta página en Google Chrome.',
    androidStep2: '2. Toca el menú de tres puntos (⋮) arriba a la derecha.',
    androidStep3: '3. Elige "Instalar app" o "Agregar a la pantalla principal".',
    windowsTitle: 'Computadora Windows (Edge o Chrome)',
    windowsStep1: '1. Abre esta página en Microsoft Edge o Google Chrome.',
    windowsStep2: '2. Toca el ícono de instalar en la barra de direcciones (o menú ⋯ / ⋮).',
    windowsStep3: '3. Pulsa "Instalar" y quedará un acceso directo en tu escritorio.',
    iosBtn: 'Instalar app',
    iosTitle: 'iPhone o iPad (Safari)',
    iosStep1: '1. Toca el botón Compartir en la barra de Safari.',
    iosStep2: '2. Desliza hacia abajo y toca "Agregar a pantalla de inicio".',
    updateReady: 'Hay una versión nueva disponible.',
    updateBtn: 'Actualizar',
    offlineReady: 'Sin conexión · Todo guardado en este dispositivo'
  },
  voiceWarnUnsupported:
    'Este navegador no puede leer en voz alta. Abre la app en Chrome, Edge o Safari para escuchar las preguntas.',
  voiceWarnNoSpanish:
    'Tu dispositivo no tiene una voz en español instalada. Instala una voz "Español (México)" o "Español (Estados Unidos)" en los ajustes de texto a voz del dispositivo.',
  parents: {
    gateTitle: 'Solo para adultos',
    gateErr: 'Esa no es la respuesta. Intenta de nuevo.',
    gateOk: 'Entrar',
    cancel: 'Cancelar',
    close: 'Cerrar',
    resetTitle: '¿Borrar todo el progreso?',
    resetDesc: 'Se perderán estrellas, niveles e historial de este perfil. No se puede deshacer.',
    resetYes: 'Sí, borrar',
    resetHistTitle: '¿Reiniciar historial del juego?',
    resetHistDesc:
      'Se borrarán las rondas registradas y los días de juego de este perfil, pero se conservarán su nombre, estrellas, niveles y premios.',
    resetHistYes: 'Sí, reiniciar historial'
  }
} as const;

export const ABC = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
export const VOWELS = ['A', 'E', 'I', 'O', 'U'] as const;

export const LETTER_NAMES: Record<string, string> = {
  A: 'a',
  B: 'be',
  C: 'ce',
  D: 'de',
  E: 'e',
  F: 'efe',
  G: 'ge',
  H: 'hache',
  I: 'i',
  J: 'jota',
  K: 'ka',
  L: 'ele',
  M: 'eme',
  N: 'ene',
  Ñ: 'eñe',
  O: 'o',
  P: 'pe',
  Q: 'cu',
  R: 'erre',
  S: 'ese',
  T: 'te',
  U: 'u',
  V: 've',
  W: 'doble ve',
  X: 'equis',
  Y: 'ye',
  Z: 'zeta'
};

export const LETTER_SOUNDS: Record<string, string> = {
  A: 'aaa, como avión',
  B: 'b, como barco',
  C: 'k o s, como casa',
  D: 'd, como dado',
  E: 'eee, como elefante',
  F: 'fff, como foca',
  G: 'g, como gato',
  H: 'calladita, no suena, como helado',
  I: 'iii, como isla',
  J: 'jjj, como jirafa',
  K: 'k, como kiwi',
  L: 'lll, como luna',
  M: 'mmm, como mamá',
  N: 'nnn, como nube',
  Ñ: 'ñ, como piña',
  O: 'ooo, como oso',
  P: 'p, como pato',
  Q: 'k, como queso',
  R: 'rrr, como ratón',
  S: 'sss, como sapo',
  T: 't, como taza',
  U: 'uuu, como uva',
  V: 'v, como vaca',
  W: 'u, como kiwi',
  X: 'ks, como xilófono',
  Y: 'y, como yoyo',
  Z: 'sss, como zapato'
};

export const VOWEL_CUES: Record<string, string> = {
  A: 'Abre grande la boca: aaa',
  E: 'Sonríe un poco: eee',
  I: 'Sonríe chiquito: iii',
  O: 'Haz boca redonda: ooo',
  U: 'Haz trompita de besito: uuu'
};
