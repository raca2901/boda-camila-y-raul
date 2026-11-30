import { supabase, isConfigured } from './supabase';
import {
  CABALLEROS_PROFILES,
  createInitialCaballerosProgress,
} from '../data/caballeros';
import type { CaballeroId, CaballeroProgress, CaballeroStage } from '../types/caballeros';

const LOCAL_STORAGE_KEY = 'wedding_caballeros_progress_v1';
const LOCAL_UNLOCKED_KEY = 'wedding_caballeros_unlocked_self_v1';

interface StoredNotesPayload {
  stage: CaballeroStage;
  passedOrder: number | null;
  attempts: number;
  matchedKeyword: string | null;
  oathSigned: boolean;
  verifiedAt: string | null;
  acceptedAt: string | null;
}

const CODE_TO_CABALLERO_ID: Record<string, CaballeroId> = Object.fromEntries(
  CABALLEROS_PROFILES.map((p) => [p.dbCode, p.id])
) as Record<string, CaballeroId>;

export const getLocalUnlockedIds = (): CaballeroId[] => {
  try {
    const raw = localStorage.getItem(LOCAL_UNLOCKED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CaballeroId[]) : [];
  } catch {
    return [];
  }
};

export const markLocalUnlockedId = (id: CaballeroId) => {
  try {
    const current = new Set(getLocalUnlockedIds());
    current.add(id);
    localStorage.setItem(LOCAL_UNLOCKED_KEY, JSON.stringify([...current]));
  } catch {
    // ignore storage quota errors
  }
};

export const clearLocalUnlockedId = (id?: CaballeroId) => {
  try {
    if (!id) {
      localStorage.removeItem(LOCAL_UNLOCKED_KEY);
      return;
    }
    const next = getLocalUnlockedIds().filter((item) => item !== id);
    localStorage.setItem(LOCAL_UNLOCKED_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
};

export const loadLocalCaballerosProgress = (): Record<CaballeroId, CaballeroProgress> => {
  const base = createInitialCaballerosProgress();
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<Record<CaballeroId, CaballeroProgress>>;
    for (const profile of CABALLEROS_PROFILES) {
      if (parsed[profile.id]) {
        base[profile.id] = { ...base[profile.id], ...parsed[profile.id] };
      }
    }
    return base;
  } catch {
    return base;
  }
};

export const saveLocalCaballerosProgress = (
  progress: Record<CaballeroId, CaballeroProgress>
) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
};

/**
 * Fetches live status of all 6 Caballeros from Supabase.
 * Uses reserved __ORDEN_* rows in `public.guests` (filtered out of normal wedding guests)
 * so real-time shared sync works immediately across all 6 devices without extra SQL setup.
 */
export const fetchCaballerosProgressFromDb = async (): Promise<Record<
  CaballeroId,
  CaballeroProgress
> | null> => {
  if (!supabase || !isConfigured) return null;

  try {
    const { data, error } = await supabase
      .from('guests')
      .select('id, code, status, notes, updated_at')
      .like('code', '__ORDEN_%');

    if (error) {
      console.warn('Error fetching caballeros progress:', error.message);
      return null;
    }

    const result = createInitialCaballerosProgress();
    for (const row of data || []) {
      const code = String(row.code || '');
      const cabId = CODE_TO_CABALLERO_ID[code];
      if (!cabId) continue;

      let parsedNotes: Partial<StoredNotesPayload> = {};
      if (typeof row.notes === 'string' && row.notes.trim().startsWith('{')) {
        try {
          parsedNotes = JSON.parse(row.notes) as Partial<StoredNotesPayload>;
        } catch {
          parsedNotes = {};
        }
      }

      const fallbackStage: CaballeroStage =
        row.status === 'confirmed' ? 'accepted' : 'locked';

      result[cabId] = {
        id: cabId,
        stage: parsedNotes.stage || fallbackStage,
        passedOrder:
          typeof parsedNotes.passedOrder === 'number' ? parsedNotes.passedOrder : null,
        attempts: typeof parsedNotes.attempts === 'number' ? parsedNotes.attempts : 0,
        matchedKeyword:
          typeof parsedNotes.matchedKeyword === 'string'
            ? parsedNotes.matchedKeyword
            : null,
        oathSigned: Boolean(parsedNotes.oathSigned),
        verifiedAt:
          typeof parsedNotes.verifiedAt === 'string' ? parsedNotes.verifiedAt : null,
        acceptedAt:
          typeof parsedNotes.acceptedAt === 'string' ? parsedNotes.acceptedAt : null,
        updatedAt:
          typeof row.updated_at === 'string' ? row.updated_at : new Date().toISOString(),
      };
    }

    saveLocalCaballerosProgress(result);
    return result;
  } catch (err) {
    console.error('Exception fetching caballeros progress:', err);
    return null;
  }
};

/**
 * Upserts a single Caballero's live status to Supabase so every other friend sees it immediately.
 */
export const saveCaballeroProgressToDb = async (
  entry: CaballeroProgress
): Promise<boolean> => {
  const profile = CABALLEROS_PROFILES.find((p) => p.id === entry.id);
  if (!profile) return false;

  // Always update local cache immediately
  const localAll = loadLocalCaballerosProgress();
  localAll[entry.id] = entry;
  saveLocalCaballerosProgress(localAll);

  if (!supabase || !isConfigured) return false;

  const payload: StoredNotesPayload = {
    stage: entry.stage,
    passedOrder: entry.passedOrder,
    attempts: entry.attempts,
    matchedKeyword: entry.matchedKeyword,
    oathSigned: entry.oathSigned,
    verifiedAt: entry.verifiedAt,
    acceptedAt: entry.acceptedAt,
  };

  try {
    const { error } = await supabase.from('guests').upsert(
      [
        {
          id: profile.dbId,
          code: profile.dbCode,
          name: `[ORDEN] ${profile.name} (${profile.codename})`,
          phone: '',
          passes: 1,
          confirmed_passes: entry.stage === 'accepted' ? 1 : 0,
          status: entry.stage === 'accepted' ? 'confirmed' : 'pending',
          dietary_preference: 'standard',
          dietary_notes: '',
          notes: JSON.stringify(payload),
          updated_at: new Date().toISOString(),
        },
      ],
      { onConflict: 'id' }
    );

    if (error) {
      console.error('Error saving caballero progress to Supabase:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Exception saving caballero progress:', err);
    return false;
  }
};

/**
 * Resets one or all Caballeros back to 'locked' (used by Raúl in AdminPanel for testing).
 */
export const resetCaballeroProgressInDb = async (
  targetId?: CaballeroId
): Promise<Record<CaballeroId, CaballeroProgress>> => {
  const fresh = createInitialCaballerosProgress();
  const targets = targetId
    ? CABALLEROS_PROFILES.filter((p) => p.id === targetId)
    : CABALLEROS_PROFILES;

  for (const profile of targets) {
    await saveCaballeroProgressToDb(fresh[profile.id]);
    clearLocalUnlockedId(profile.id);
  }

  const latest = (await fetchCaballerosProgressFromDb()) || loadLocalCaballerosProgress();
  return latest;
};
