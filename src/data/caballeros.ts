import type { CaballeroProfile, CaballeroId, CaballeroProgress } from '../types/caballeros';

export const CABALLEROS_PROFILES: CaballeroProfile[] = [
  {
    id: 'mejia',
    dbId: 'caba0001-2027-4000-8000-000000000001',
    dbCode: '__ORDEN_MEJIA__',
    agentNumber: '01',
    name: 'Mejía',
    codename: 'Agente Galahad',
    portraitUrl: '/media/caballeros/mejia.jpg',
    portraitPosition: 'object-top',
    challengePrompt: '«¿Cuántos huevos le doy?»',
    challengeSubtext:
      'Solo quien realmente compartió esta historia conoce la clave exacta que responde a este llamado.',
    hint: 'Pista clasificada: algo irresistible recién salido del horno y un número legendario de tres cifras (2__).',
    acceptedKeywords: [
      'panzeroti',
      'panzerotti',
      'panseroti',
      'panserotti',
      'panzerote',
      'panzeroti 249',
      'panzerotti 249',
      '249',
    ],
    personalNote:
      'Mejía, hay códigos y carcajadas que solo existen cuando la amistad es de verdad. No imagino dar este paso sin tenerte en mi primera línea.',
  },
  {
    id: 'ricardo',
    dbId: 'caba0002-2027-4000-8000-000000000002',
    dbCode: '__ORDEN_RICARDO__',
    agentNumber: '02',
    name: 'Ricardo',
    codename: 'Agente Merlin',
    portraitUrl: '/media/caballeros/ricardo.jpg',
    portraitPosition: 'object-top',
    challengePrompt:
      'Escribe una palabra clave de los temas que nunca faltan entre nosotros… o esa frase clásica que nos delata.',
    challengeSubtext:
      'Entre el futuro, el mapa, los recuerdos de juventud y una línea inmortal, basta con acertar una clave.',
    hint: 'Pista clasificada: tecnología inteligente (2 letras), maletas y destinos, nuestra época escolar, o «usted no sabe quién…».',
    exactWordKeywords: ['ia', 'ai'],
    acceptedKeywords: [
      'inteligencia artificial',
      'viajes',
      'viaje',
      'viajar',
      'colegio',
      'cole',
      'usted no sabe quien soy yo',
      'no sabe quien soy yo',
      'no sabe quien soy',
      'quien soy yo',
      'sabe quien soy',
    ],
    personalNote:
      'Ricardo, desde el colegio hasta las conversaciones sobre el futuro y los viajes, siempre has estado ahí con visión y hermandad. Te quiero en este consejo.',
  },
  {
    id: 'samuel',
    dbId: 'caba0003-2027-4000-8000-000000000003',
    dbCode: '__ORDEN_SAMUEL__',
    agentNumber: '03',
    name: 'Samuel',
    codename: 'Agente Lancelot',
    portraitUrl: '/media/caballeros/samuel.jpg',
    portraitPosition: 'object-top',
    challengePrompt:
      'Escribe una palabra clave de nuestras conversaciones de siempre: entre balances serios y una expresión muy nuestra.',
    challengeSubtext:
      'Números claros, disciplina o ese calificativo que solo nosotros entendemos. Una sola clave abre tu expediente.',
    hint: 'Pista clasificada: manejo del dinero, lo que hay que saldar o guardar… o una palabra que empieza por «loc…».',
    acceptedKeywords: [
      'finanzas',
      'finanza',
      'deudas',
      'deuda',
      'ahorro',
      'ahorrar',
      'ahorros',
      'locota',
      'locote',
    ],
    personalNote:
      'Samuel, pocas amistades combinan conversaciones serias sobre la vida con tanta confianza y humor genuino. Necesito tu respaldo ese día.',
  },
  {
    id: 'johnson',
    dbId: 'caba0004-2027-4000-8000-000000000004',
    dbCode: '__ORDEN_JOHNSON__',
    agentNumber: '04',
    name: 'Johnson',
    codename: 'Agente Percival',
    portraitUrl: '/media/caballeros/johnson.jpg',
    portraitPosition: 'object-top',
    challengePrompt:
      'Código del portafolio: escribe una palabra clave del mundo estratégico que siempre analizamos juntos.',
    challengeSubtext:
      'Quien piensa a largo plazo sabe exactamente qué palabra desbloquea esta bóveda.',
    hint: 'Pista clasificada: títulos de empresas, rendimientos periódicos o poner el capital a crecer.',
    acceptedKeywords: [
      'acciones',
      'accion',
      'dividendos',
      'dividendo',
      'invertir',
      'inversion',
      'inversiones',
      'portafolio',
      'bolsa',
    ],
    personalNote:
      'Johnson, las mejores decisiones de la vida son inversiones a largo plazo, y rodearme de amigos con tu criterio y lealtad es una de las más grandes.',
  },
  {
    id: 'nixon',
    dbId: 'caba0005-2027-4000-8000-000000000005',
    dbCode: '__ORDEN_NIXON__',
    agentNumber: '05',
    name: 'Nixon',
    codename: 'Agente Arthur',
    portraitUrl: '/media/caballeros/nixon.jpg',
    portraitPosition: 'object-top',
    challengePrompt:
      'Palabra clave de tu expediente: nombra uno de los tres pilares que siempre aparecen en nuestra historia.',
    challengeSubtext:
      'Un sabor infaltable, un hábito de crecimiento o el arte de dirigir. Con uno solo demuestras que eres tú.',
    hint: 'Pista clasificada: un lácteo clásico, sentarse con los libros o gestionar/dirigir con cabeza fría.',
    acceptedKeywords: [
      'queso',
      'quesito',
      'estudiar',
      'estudio',
      'estudios',
      'administrar',
      'administracion',
      'administrador',
    ],
    personalNote:
      'Nixon, tu constancia, tu criterio y tu amistad le dan peso y calma a cualquier mesa. Esta boda no estaría completa sin ti a mi lado.',
  },
  {
    id: 'rolo',
    dbId: 'caba0006-2027-4000-8000-000000000006',
    dbCode: '__ORDEN_ROLO__',
    agentNumber: '06',
    name: 'Rolo',
    codename: 'Agente Tristan',
    portraitUrl: '/media/caballeros/rolo.jpg',
    portraitPosition: 'object-top',
    challengePrompt:
      'Prueba de la mesa secreta: escribe una de las palabras que conectan nuestra historia.',
    challengeSubtext:
      'Entre estrategia de 64 casillas, algo de panadería, tu apodo, un símbolo de compromiso o un reto entre amigos.',
    hint: 'Pista clasificada: el juego de reyes, algo recién horneado, tu apodo, lo que sella un compromiso o jugársela en un reto.',
    exactWordKeywords: ['pan'],
    acceptedKeywords: [
      'ajedrez',
      'jaque',
      'chess',
      'rolo',
      'anillo',
      'anillos',
      'apuesta',
      'apuestas',
      'apostar',
      'panaderia',
    ],
    personalNote:
      'Rolo, cada buena jugada y cada reto compartido construyó esta hermandad. Hoy te toca ocupar tu silla oficial como Caballero de Honor.',
  },
];

export const createInitialCaballerosProgress = (): Record<CaballeroId, CaballeroProgress> => {
  const now = new Date().toISOString();
  const map = {} as Record<CaballeroId, CaballeroProgress>;
  for (const profile of CABALLEROS_PROFILES) {
    map[profile.id] = {
      id: profile.id,
      stage: 'locked',
      passedOrder: null,
      attempts: 0,
      matchedKeyword: null,
      oathSigned: false,
      verifiedAt: null,
      acceptedAt: null,
      updatedAt: now,
    };
  }
  return map;
};

/** Normalize string: lowercase, strip accents, collapse punctuation/spaces */
export function normalizeAnswer(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Lightweight Levenshtein distance for typo tolerance on single words */
function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

/**
 * Validates whether a friend's answer demonstrates they know Raúl.
 * Flexible: ignores accents, case, punctuation, accepts embedded phrases,
 * and allows small spelling typos on words >= 5 characters.
 */
export function validateCaballeroAnswer(
  profile: CaballeroProfile,
  rawInput: string
): { valid: boolean; matched: string | null } {
  const normalized = normalizeAnswer(rawInput);
  if (!normalized) return { valid: false, matched: null };

  const inputWords = normalized.split(' ').filter(Boolean);

  // 1. Check short exact-word keywords (e.g. 'ia', 'pan') so 'dia' or 'pantalon' don't false-match
  if (profile.exactWordKeywords) {
    for (const kw of profile.exactWordKeywords) {
      const normKw = normalizeAnswer(kw);
      if (inputWords.includes(normKw)) {
        return { valid: true, matched: kw };
      }
    }
  }

  // 2. Check accepted keywords & phrases
  for (const kw of profile.acceptedKeywords) {
    const normKw = normalizeAnswer(kw);
    if (!normKw) continue;

    // Direct containment (handles sentences like "creo que es panzeroti 249" or "usted no sabe quien soy yo")
    if (normalized === normKw || normalized.includes(normKw)) {
      return { valid: true, matched: kw };
    }

    // If keyword is a single word >= 5 chars, allow 1-2 char typo (e.g. panseroti / dividendoz)
    if (!normKw.includes(' ') && normKw.length >= 5) {
      const maxDist = normKw.length >= 8 ? 2 : 1;
      for (const word of inputWords) {
        if (Math.abs(word.length - normKw.length) <= maxDist) {
          if (levenshtein(word, normKw) <= maxDist) {
            return { valid: true, matched: kw };
          }
        }
      }
    }
  }

  return { valid: false, matched: null };
}
