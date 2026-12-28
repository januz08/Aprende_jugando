import type { CategoryId, DialogueLine, IntroScript, VisualSpec } from '../core/types';
import { COLOR_HEX } from './colors';

export function buildIntroScript(
  cat: CategoryId | 'lab',
  level: number,
  childName: string,
  alreadyGreeted: boolean
): IntroScript {
  const nm = childName ? `, ${childName}` : '';
  let body: DialogueLine[] = [];
  let demo: VisualSpec = { type: 'none' };

  switch (cat) {
    case 'contar':
      body = [
        ['m', '¡Hoy vamos a contar juntos!'],
        ['c', 'Vas a ver muchos dibujitos. Toca cada uno con tu dedito y yo cuento contigo: uno, dos, tres.'],
        ['m', 'Al final, toca el número grande que dice cuántos hay.']
      ];
      demo = { type: 'demo-count', emoji: '🍎', count: 3 };
      break;
    case 'numeros':
      body = [
        ['m', '¡Vamos a jugar con los números!'],
        ['c', 'Yo te digo un número en voz alta, y tú buscas su dibujito y lo tocas.'],
        ['m', 'También adivinamos cuál sigue después, o cuál tiene más cosas.']
      ];
      demo = { type: 'sequence', items: ['1', '2', '?'], answerIndex: 2, answerLabel: '3' };
      break;
    case 'letras': {
      const line2 =
        [
          'Escucha bien la letra que te digo y busca la grande junto a su hermanita chiquita.',
          'Arriba verás una letra grandota. Abajo buscas a su hermanita chiquita.',
          'Mira el dibujito. Escucha con qué sonido empieza su nombre y toca esa letra.'
        ][level] ?? 'Escucha bien la letra que te digo y búscala.';
      body = [
        ['m', '¡Vamos a jugar con las letras!'],
        ['c', line2]
      ];
      demo =
        level === 0
          ? { type: 'glyph', value: 'M - m' }
          : level === 1
            ? { type: 'demo-arrow', left: 'A', right: 'a' }
            : { type: 'demo-word-arrow', emoji: '🐝', letter: 'A - a' };
      break;
    }
    case 'vocales': {
      const line3 =
        [
          'Escucha la vocal que te digo y tócala con tu dedito.',
          'Arriba te enseño la vocal grandota y tú buscas a su hermanita chiquita.',
          'Mira el dibujo y alarga el primer sonidito: ¿es a, e, i, o, u?'
        ][level] ?? 'Escucha la vocal que te digo y tócala.';
      body = [
        ['m', 'Las vocales son cinco amigas que cantan: a, e, i, o, u.'],
        ['c', '¡Canta conmigo! a, e, i, o, u.'],
        ['m', line3]
      ];
      demo = { type: 'equation', text: 'A - a · E - e · I - i · O - o · U - u' };
      break;
    }
    case 'silabas': {
      const line3 =
        [
          'Cuando una letra abraza a una vocal, hacen un sonido juntito. Por ejemplo: la eme con la vocal á dicen: má, como en manzana.',
          'Ahora vamos a descubrir qué letra o vocal falta para completar la sílaba.',
          'Mira el dibujo, escucha la palabra en pedacitos y toca la primera sílaba.'
        ][level] ?? 'Cuando una letra abraza a una vocal, forman una sílaba.';
      body = [
        ['m', '¡Hoy vamos a juntar letras y vocales para hacer sílabas!'],
        ['c', line3]
      ];
      demo = { type: 'syllable-mix', left: 'm', right: 'a', result: 'ma' };
      break;
    }
    case 'suma':
      body = [
        ['m', 'Sumar es juntar cosas.'],
        ['c', 'Si tengo dos manzanas y llegan una más... ¡toca todas y cuenta conmigo: una, dos, tres!'],
        ['m', 'Después toca el número del total.']
      ];
      demo = { type: 'demo-sum', emoji: '🍎', a: 2, b: 1 };
      break;
    case 'resta':
      body = [
        ['m', 'Restar es quitar cosas.'],
        ['c', 'Si tengo cuatro galletas y me como una, esa lleva una equis. ¡Ya se fue!'],
        ['m', 'Toca solo las galletas que quedaron sin equis y cuéntalas.']
      ];
      demo = { type: 'demo-sub', emoji: '🍪', total: 4, left: 3 };
      break;
    case 'multi':
      body = [
        ['m', 'Multiplicar es contar cajitas iguales.'],
        ['c', 'Tres por dos quiere decir: tres cajitas, y en cada cajita hay dos fresas.'],
        ['m', 'Toca todos los dibujitos y cuéntalos juntos.']
      ];
      demo = { type: 'demo-multi', emoji: '🍓', groups: 3, perGroup: 2 };
      break;
    case 'colores': {
      const perLvl: DialogueLine[][] = [
        [['c', 'Escucha el color que te digo y toca la mancha de pintura igualita.']],
        [['c', 'Te muestro una cosita, como una fresa. Tú tocas la pintura de su mismo color.']],
        [
          ['c', 'Vamos a revolver dos pinturas mágicas. ¿Qué color nuevo nace?'],
          ['m', '¡Por ejemplo, rojo y amarillo hacen naranja!']
        ],
        [
          ['c', 'Mira el color de arriba y toca las dos pinturas que se juntan para hacerlo.'],
          ['m', 'Por ejemplo, para hacer verde mezclamos azul y amarillo.']
        ]
      ];
      body = [['m', '¡Vamos a jugar con los colores!'], ...(perLvl[level] ?? perLvl[0]!)];
      demo =
        level === 0
          ? { type: 'demo-blobs', colors: [COLOR_HEX.rojo, COLOR_HEX.azul, COLOR_HEX.amarillo] }
          : level === 1
            ? { type: 'demo-obj-color', emoji: '🍓', hex: COLOR_HEX.rojo }
            : level === 2
              ? {
                  type: 'color-mix',
                  aHex: COLOR_HEX.rojo,
                  bHex: COLOR_HEX.amarillo,
                  rHex: COLOR_HEX.naranja,
                  label: ''
                }
              : {
                  type: 'color-mix',
                  aHex: COLOR_HEX.azul,
                  bHex: COLOR_HEX.amarillo,
                  rHex: COLOR_HEX.verde,
                  label: '',
                  reverse: true
                };
      break;
    }
    case 'mezcla':
      body = [
        ['c', '¡Hoy toca juego sorpresa!'],
        ['m', 'Te vamos a preguntar de todo un poquito: contar, letras, sílabas y colores.']
      ];
      demo = { type: 'demo-surprise' };
      break;
    case 'lab':
      body = [
        ['m', '¡Bienvenido a nuestro taller de pinturas mágicas!'],
        ['c', 'Toca dos botes de pintura y mira qué color nuevo nace.'],
        ['m', '¡Hay quince colores secretos por descubrir!']
      ];
      demo = {
        type: 'color-mix',
        aHex: COLOR_HEX.azul,
        bHex: COLOR_HEX.amarillo,
        rHex: COLOR_HEX.verde,
        label: ''
      };
      break;
  }

  const hi: DialogueLine[] = alreadyGreeted
    ? [['c', `¡Hola${nm}!`]]
    : [
        ['c', `¡Hola${nm}! Soy Tito, la zarigüeya.`],
        ['m', 'Y yo soy Mapi, el mapache.']
      ];

  const end: DialogueLine[] =
    cat === 'lab'
      ? [['c', '¡Toca el botón verde de abajo para empezar!']]
      : [
          ['c', 'No pasa nada si te equivocas. ¡Lo intentas otra vez y yo te ayudo!'],
          ['m', '¿Listo? ¡Toca el botón verde para jugar!']
        ];

  return { lines: [...hi, ...body, ...end], demo };
}
