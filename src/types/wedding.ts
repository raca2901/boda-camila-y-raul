export type RsvpStatus = 'pending' | 'confirmed' | 'declined';

export type MemberRsvpStatus = 'pending' | 'confirmed' | 'declined';

export interface GuestMember {
  name: string;
  status: MemberRsvpStatus;
}

export type DietaryPreference = 'standard' | 'vegetarian' | 'vegan' | 'gluten_free' | 'other';

export interface Guest {
  id: string; // Internal UUID (e.g. "e8a8b132-7fd8-4d5c-9c02-e22131ec8701")
  code: string; // Short Narnia-themed code (e.g. "cair-paravel")
  name: string;
  phone?: string;
  passes: number; // Maximum allowed guests
  confirmedPasses: number; // Actual attending count
  members?: GuestMember[]; // Individual people in this invitation
  status: RsvpStatus;
  dietaryPreference?: DietaryPreference;
  dietaryNotes?: string;
  notes?: string; // Romantic message or well-wishes from the guest
  sentAt?: string; // ISO timestamp when invitation was sent to guest
  openedAt?: string; // ISO timestamp when guest first opened the invitation
  lastOpenedAt?: string; // ISO timestamp of most recent open
  openCount?: number; // Number of times the invitation was opened
  updatedAt?: string;
}

export interface WeddingConfig {
  brideName: string;
  groomName: string;
  weddingDate: string; // ISO 8601 string
  ceremonyTime: string;
  receptionTime: string;
  ceremonyVenue: string;
  ceremonyAddress: string;
  ceremonyMapsUrl: string;
  receptionVenue: string;
  receptionAddress: string;
  receptionMapsUrl: string;
  dressCodeTitle: string;
  dressCodeDescription: string;
  bankAccountInfo: {
    bankName: string;
    accountType: string;
    accountNumber: string;
    holderName: string;
    idNumber: string;
  };
}

// Generate RFC4122 compliant UUID v4
export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const NARNIA_CODES: string[] = [
  'aslan',
  'narnia',
  'cair-paravel',
  'leon-aslan',
  'farol-narnia',
  'ropero-magico',
  'estrella-alba',
  'reino-narnia',
  'tumnus',
  'reepicheep',
  'caspian',
  'lucy',
  'edmund',
  'peter',
  'susan',
  'beruna',
  'archenland',
  'calormen',
  'telmar',
  'ramandu',
  'coriakin',
  'shasta',
  'aravis',
  'digory',
  'polly',
  'bree',
  'hwin',
  'eustace',
  'jill',
  'puddleglum',
  'mesa-piedra',
  'bosque-narnia',
  'corona-oro',
  'espada-rhindon',
  'cuerno-susan',
  'escudo-aslan',
  'mar-oriental',
  'puente-beruna',
  'valle-eterno',
  'castillo-real',
  'trono-oro',
  'viajero-alba',
  'torre-marfil',
  'fuente-eterna',
  'jardin-secreto',
  'aurora-narnia',
  'sol-dorado',
  'luna-plata',
  'viento-sur',
  'luz-farol',
  'puerta-ropero',
  'llama-eterna',
  'palacio-real',
  'senda-aslan',
  'brisa-oriental',
  'alba-real',
  'reino-eterno',
  'isla-estrella',
  'bosque-eterno',
  'cielo-narnia',
];

const NARNIA_NOUNS = [
  'aslan',
  'narnia',
  'farol',
  'ropero',
  'trono',
  'corona',
  'bosque',
  'reino',
  'estrella',
  'valle',
  'puerta',
  'aurora',
  'escudo',
  'mar',
  'alba',
];

const NARNIA_ADJECTIVES = [
  'real',
  'dorado',
  'eterno',
  'magico',
  'oriental',
  'valiente',
  'noble',
  'luminoso',
  'antiguo',
  'sagrado',
  'blanco',
  'sereno',
];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates a unique 1- or 2-word code inspired by The Chronicles of Narnia.
 */
export function generateNarniaCode(existingCodes: Iterable<string> = []): string {
  const used = new Set(
    Array.from(existingCodes)
      .filter(Boolean)
      .map((c) => c.trim().toLowerCase())
  );

  for (const candidate of shuffleArray(NARNIA_CODES)) {
    if (!used.has(candidate)) {
      return candidate;
    }
  }

  const combinations: string[] = [];
  for (const noun of NARNIA_NOUNS) {
    for (const adj of NARNIA_ADJECTIVES) {
      combinations.push(`${noun}-${adj}`);
    }
  }

  for (const candidate of shuffleArray(combinations)) {
    if (!used.has(candidate)) {
      return candidate;
    }
  }

  for (let attempt = 0; attempt < 50; attempt++) {
    const candidate = `narnia-${Math.floor(100 + Math.random() * 900)}`;
    if (!used.has(candidate)) {
      return candidate;
    }
  }

  return `narnia-${Date.now().toString(36).slice(-5)}`;
}
