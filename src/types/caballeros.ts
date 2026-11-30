export type CaballeroId =
  | 'mejia'
  | 'ricardo'
  | 'samuel'
  | 'johnson'
  | 'nixon'
  | 'rolo';

export type CaballeroStage = 'locked' | 'verified' | 'accepted';

export interface CaballeroProfile {
  id: CaballeroId;
  dbId: string; // Deterministic RFC-4122 UUID for Supabase sync
  dbCode: string; // Reserved __ORDEN_* code so it stays separate from wedding guests
  agentNumber: string; // '01' .. '06'
  name: string;
  codename: string;
  portraitUrl: string;
  /** True while using raw reference photo before custom AI suit portrait is generated */
  isStyledFallback?: boolean;
  portraitPosition?: string;
  challengePrompt: string;
  challengeSubtext: string;
  hint: string;
  acceptedKeywords: string[];
  /** Short words that must match as whole words so they don't trigger accidental substrings */
  exactWordKeywords?: string[];
  personalNote: string;
}

export interface CaballeroProgress {
  id: CaballeroId;
  stage: CaballeroStage;
  passedOrder: number | null;
  attempts: number;
  matchedKeyword: string | null;
  oathSigned: boolean;
  verifiedAt: string | null;
  acceptedAt: string | null;
  updatedAt: string;
}
