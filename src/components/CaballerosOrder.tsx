import React, { useState, useEffect, useCallback, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  Shield,
  Lock,
  CheckCircle2,
  Sparkles,
  KeyRound,
  Eye,
  ArrowLeft,
  Download,
  MessageCircle,
  RefreshCw,
  AlertTriangle,
  Crown,
  CalendarClock,
  Check,
  Users,
  ShieldCheck,
  Radio,
} from 'lucide-react';
import {
  CABALLEROS_PROFILES,
  validateCaballeroAnswer,
} from '../data/caballeros';
import type {
  CaballeroId,
  CaballeroProfile,
  CaballeroProgress,
} from '../types/caballeros';
import {
  fetchCaballerosProgressFromDb,
  loadLocalCaballerosProgress,
  saveCaballeroProgressToDb,
  getLocalUnlockedIds,
  markLocalUnlockedId,
} from '../lib/caballerosService';
import { generateCaballeroCredential } from '../lib/caballeroCredentialGenerator';
import { supabase, isConfigured } from '../lib/supabase';

interface CaballerosOrderProps {
  onOpenAdmin: () => void;
}

const OATH_ITEMS = [
  'Juro guardar discreción y no soplarle las palabras clave a los demás hasta que demuestren ser dignos.',
  'Juro respaldar a Raúl con lealtad, buena energía y altura rumbo al 31 de enero de 2027.',
  'Juro acudir al llamado de la Reunión Secreta del Consejo apenas se revelen las coordenadas.',
];

/** Kingsman-inspired geometric Secret Order Emblem */
const OrderCrestSvg: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="orderGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f9e5a0" />
        <stop offset="50%" stopColor="#d4af37" />
        <stop offset="100%" stopColor="#8a641c" />
      </linearGradient>
    </defs>
    {/* Outer diamond-circle crest */}
    <circle cx="60" cy="60" r="54" stroke="url(#orderGold)" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.65" />
    <circle cx="60" cy="60" r="46" stroke="url(#orderGold)" strokeWidth="2" />
    {/* Shield */}
    <path
      d="M60 22 L88 33 V58 C88 76 75 90 60 98 C45 90 32 76 32 58 V33 L60 22 Z"
      fill="rgba(12, 22, 18, 0.85)"
      stroke="url(#orderGold)"
      strokeWidth="2.2"
    />
    {/* Inner Kingsman geometric K / Crown motif */}
    <path d="M47 40 L53 48 L60 37 L67 48 L73 40 L70 53 H50 L47 40 Z" fill="url(#orderGold)" />
    <line x1="46" y1="60" x2="74" y2="60" stroke="url(#orderGold)" strokeWidth="1.5" opacity="0.85" />
    <path d="M51 67 L60 84 L69 67" stroke="url(#orderGold)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="60" cy="72" r="2.5" fill="#f9e5a0" />
  </svg>
);

export const CaballerosOrder: React.FC<CaballerosOrderProps> = ({ onOpenAdmin }) => {
  const [progressMap, setProgressMap] = useState<Record<CaballeroId, CaballeroProgress>>(
    () => loadLocalCaballerosProgress()
  );
  const [localUnlocked, setLocalUnlocked] = useState<CaballeroId[]>(() =>
    getLocalUnlockedIds()
  );
  const [isSyncing, setIsSyncing] = useState(false);

  // Active interaction state
  const [selectedId, setSelectedId] = useState<CaballeroId | null>(null);
  const [viewMode, setViewMode] = useState<'board' | 'challenge' | 'unlocking' | 'dossier'>('board');

  // Challenge form state
  const [answerInput, setAnswerInput] = useState('');
  const [challengeError, setChallengeError] = useState<string | null>(null);
  const [localFailedAttempts, setLocalFailedAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [shakeForm, setShakeForm] = useState(false);

  // Dossier oath & credential state
  const [checkedOaths, setCheckedOaths] = useState<boolean[]>([false, false, false]);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isGeneratingCred, setIsGeneratingCred] = useState(false);
  const [credentialPreview, setCredentialPreview] = useState<{
    dataUrl: string;
    filename: string;
  } | null>(null);

  const selectedProfile: CaballeroProfile | null = useMemo(
    () => CABALLEROS_PROFILES.find((p) => p.id === selectedId) || null,
    [selectedId]
  );

  const selectedProgress: CaballeroProgress | null = useMemo(
    () => (selectedId ? progressMap[selectedId] : null),
    [selectedId, progressMap]
  );

  // Fetch live status from Supabase
  const refreshLiveBoard = useCallback(async (showSpinner = false) => {
    if (showSpinner) setIsSyncing(true);
    const dbData = await fetchCaballerosProgressFromDb();
    if (dbData) {
      setProgressMap(dbData);
    }
    if (showSpinner) {
      setTimeout(() => setIsSyncing(false), 350);
    }
  }, []);

  useEffect(() => {
    refreshLiveBoard(false);
  }, [refreshLiveBoard]);

  // Real-time subscription + gentle fallback polling so every friend sees new passes live
  useEffect(() => {
    const client = supabase;
    let channel: ReturnType<NonNullable<typeof supabase>['channel']> | null = null;

    if (client && isConfigured) {
      channel = client
        .channel('caballeros-order-realtime')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'guests' },
          () => {
            refreshLiveBoard(false);
          }
        )
        .subscribe();
    }

    const interval = window.setInterval(() => {
      refreshLiveBoard(false);
    }, 15000);

    const onFocus = () => refreshLiveBoard(false);
    window.addEventListener('focus', onFocus);

    return () => {
      if (client && channel) {
        client.removeChannel(channel);
      }
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [refreshLiveBoard]);

  // Derived board metrics
  const passedList = useMemo(() => {
    return CABALLEROS_PROFILES.map((profile) => ({
      profile,
      progress: progressMap[profile.id],
    }))
      .filter((item) => item.progress.stage !== 'locked')
      .sort((a, b) => (a.progress.passedOrder ?? 99) - (b.progress.passedOrder ?? 99));
  }, [progressMap]);

  const acceptedCount = useMemo(
    () =>
      CABALLEROS_PROFILES.filter((p) => progressMap[p.id].stage === 'accepted').length,
    [progressMap]
  );

  const passedCount = passedList.length;

  // Select a Caballero card from the board
  const handleSelectCaballero = (profile: CaballeroProfile) => {
    const prog = progressMap[profile.id];
    const unlockedOnThisDevice = localUnlocked.includes(profile.id);

    setSelectedId(profile.id);
    setAnswerInput('');
    setChallengeError(null);
    setLocalFailedAttempts(0);
    setShowHint(false);
    setCredentialPreview(null);

    if (prog.stage !== 'locked' && unlockedOnThisDevice) {
      // Returning knight on his own device -> open his dossier directly
      setCheckedOaths(
        prog.stage === 'accepted' ? [true, true, true] : [false, false, false]
      );
      setViewMode('dossier');
    } else {
      // Either locked OR passed on another device (requires entering his key to read private letter)
      setViewMode('challenge');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToBoard = () => {
    setViewMode('board');
    setSelectedId(null);
    setChallengeError(null);
    setAnswerInput('');
    setCredentialPreview(null);
    refreshLiveBoard(false);
  };

  // Validate personal challenge
  const handleChallengeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProfile || !selectedProgress) return;

    const trimmed = answerInput.trim();
    if (!trimmed) {
      setChallengeError('Debes ingresar una palabra clave para demostrar tu identidad.');
      return;
    }

    const { valid, matched } = validateCaballeroAnswer(selectedProfile, trimmed);

    if (!valid) {
      const nextFails = localFailedAttempts + 1;
      setLocalFailedAttempts(nextFails);
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 450);

      // Persist failed attempt count silently
      const updatedAttempt: CaballeroProgress = {
        ...selectedProgress,
        attempts: (selectedProgress.attempts || 0) + 1,
        updatedAt: new Date().toISOString(),
      };
      setProgressMap((prev) => ({ ...prev, [selectedProfile.id]: updatedAttempt }));
      void saveCaballeroProgressToDb(updatedAttempt);

      if (nextFails === 1) {
        setChallengeError(
          'Acceso denegado. Esa clave no coincide con nuestro expediente. Piensa bien en nuestra historia.'
        );
      } else {
        setChallengeError(
          'Clave incorrecta. Si necesitas ayuda, puedes desbloquear la pista clasificada abajo.'
        );
      }
      return;
    }

    // PASSED THE CHALLENGE!
    const now = new Date().toISOString();
    const alreadyPassedBefore = selectedProgress.stage !== 'locked';

    // Pull freshest board first so passedOrder doesn't collide
    const latestMap = (await fetchCaballerosProgressFromDb()) || progressMap;
    const latestEntry = latestMap[selectedProfile.id];

    const currentPassedOrders = Object.values(latestMap)
      .map((item) => item.passedOrder || 0)
      .filter((n) => n > 0);
    const nextOrder =
      latestEntry.passedOrder ??
      (currentPassedOrders.length > 0 ? Math.max(...currentPassedOrders) + 1 : 1);

    const updatedEntry: CaballeroProgress = {
      ...latestEntry,
      stage: latestEntry.stage === 'accepted' ? 'accepted' : 'verified',
      passedOrder: nextOrder,
      attempts: (latestEntry.attempts || 0) + 1,
      matchedKeyword: latestEntry.matchedKeyword || matched || trimmed,
      verifiedAt: latestEntry.verifiedAt || now,
      updatedAt: now,
    };

    markLocalUnlockedId(selectedProfile.id);
    setLocalUnlocked((prev) =>
      prev.includes(selectedProfile.id) ? prev : [...prev, selectedProfile.id]
    );
    setProgressMap((prev) => ({ ...prev, [selectedProfile.id]: updatedEntry }));
    setCheckedOaths(
      updatedEntry.stage === 'accepted' ? [true, true, true] : [false, false, false]
    );

    void saveCaballeroProgressToDb(updatedEntry);

    if (alreadyPassedBefore) {
      setViewMode('dossier');
    } else {
      // Cinematic unlock transition
      setViewMode('unlocking');
      window.setTimeout(() => {
        setViewMode('dossier');
        confetti({
          particleCount: 70,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#d4af37', '#f9e5a0', '#10b981', '#ffffff'],
        });
      }, 1700);
    }
  };

  // Accept official invitation & sign oath
  const handleAcceptMission = async () => {
    if (!selectedProfile || !selectedProgress) return;
    if (!checkedOaths.every(Boolean)) return;

    setIsAccepting(true);
    const now = new Date().toISOString();
    const updated: CaballeroProgress = {
      ...selectedProgress,
      stage: 'accepted',
      oathSigned: true,
      acceptedAt: selectedProgress.acceptedAt || now,
      updatedAt: now,
    };

    setProgressMap((prev) => ({ ...prev, [selectedProfile.id]: updated }));
    await saveCaballeroProgressToDb(updated);
    setIsAccepting(false);

    // Golden celebration burst
    confetti({
      particleCount: 110,
      spread: 95,
      origin: { y: 0.55 },
      colors: ['#d4af37', '#f9e5a0', '#b8860b', '#ffffff'],
    });
  };

  // Generate & download Kingsman Knight Credential
  const handleGenerateCredential = async () => {
    if (!selectedProfile || !selectedProgress) return;
    setIsGeneratingCred(true);
    try {
      const result = await generateCaballeroCredential(selectedProfile, selectedProgress);
      setCredentialPreview({ dataUrl: result.dataUrl, filename: result.filename });

      const link = document.createElement('a');
      link.href = result.dataUrl;
      link.download = result.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error generating credential:', err);
    } finally {
      setIsGeneratingCred(false);
    }
  };

  // Open WhatsApp report message
  const handleWhatsAppReport = () => {
    if (!selectedProfile || !selectedProgress) return;
    const orderTag = selectedProgress.passedOrder
      ? ` (#${selectedProgress.passedOrder} en superar la prueba)`
      : '';
    const message = encodeURIComponent(
      `🕶️ *${selectedProfile.codename} (${selectedProfile.name}) reportándose.*\n\nPrueba de dignidad superada${orderTag}. Acepto oficialmente el honor de ser uno de tus *Caballeros de Honor* para tu boda con Camila el 31 de enero de 2027.\n\nQuedo atento a las coordenadas clasificadas de la Reunión Secreta del Consejo. 🥃⚔️`
    );
    window.open(`https://wa.me/?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-[#050807] text-amber-50 relative overflow-x-hidden selection:bg-amber-400/30 selection:text-amber-100">
      {/* Subtle Kingsman Savile Row pinstripe & warm obsidian ambient glow */}
      <div
        className="fixed inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(212,175,55,0.08) 0px, rgba(212,175,55,0.08) 1px, transparent 1px, transparent 44px)',
        }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.16) 0%, rgba(6,16,13,0.88) 46%, rgba(4,7,6,0.98) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Top Classified Bar */}
      <header className="relative z-20 border-b border-amber-500/20 bg-[#050908]/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <OrderCrestSvg className="w-8 h-8 shrink-0" />
            <div>
              <p className="text-[10px] sm:text-xs font-cinzel tracking-[0.28em] text-amber-300 uppercase">
                La Orden · 31·01·27
              </p>
              <p className="text-[10px] text-amber-100/50 tracking-wider uppercase">
                Archivo Confidencial · Solo 6 Elegidos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/30 text-[11px] text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="hidden sm:inline">Consejo en vivo:</span>
              <strong className="text-amber-200">{passedCount}/6</strong>
            </div>
            <button
              onClick={() => refreshLiveBoard(true)}
              title="Actualizar estado del Consejo"
              className="p-2 rounded-full border border-amber-500/25 bg-amber-500/5 hover:bg-amber-500/15 text-amber-300 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-20">
        {/* ================================================================
            VIEW 1: BOARD OF THE 6 AGENTS
            ================================================================ */}
        {viewMode === 'board' && (
          <div className="space-y-10 animate-in fade-in duration-500">
            {/* Opening Mystique Hero */}
            <section className="text-center max-w-3xl mx-auto space-y-5 pt-2">
              <div className="flex justify-center">
                <div className="relative">
                  <div className="absolute -inset-4 rounded-full bg-amber-400/15 blur-2xl" />
                  <OrderCrestSvg className="w-20 h-20 sm:w-24 sm:h-24 relative" />
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-amber-400/35 bg-amber-500/10 text-[11px] font-cinzel tracking-[0.26em] text-amber-300 uppercase">
                <Shield className="w-3.5 h-3.5" />
                <span>Convocatoria Clasificada · Raúl Ernesto</span>
              </div>

              <h1 className="font-serif-title text-3xl sm:text-5xl md:text-6xl font-medium text-amber-50 leading-tight">
                Solo quienes realmente me conocen son{' '}
                <span className="text-gold-foil italic">dignos de ser Caballeros</span>
              </h1>

              <p className="text-sm sm:text-base text-amber-100/75 leading-relaxed max-w-2xl mx-auto">
                Seis hombres fueron seleccionados en secreto. Pero antes de revelarte qué papel
                tendrás el <strong className="text-amber-200">31 de enero de 2027</strong> —y
                quiénes tendrán derecho a asistir a la{' '}
                <strong className="text-amber-200">Reunión Secreta</strong>—, elige tu expediente y
                supera la prueba que solo tú y yo conocemos.
              </p>
            </section>

            {/* Live Council Status Tracker */}
            <section className="max-w-4xl mx-auto rounded-2xl border border-amber-500/25 bg-[#09100e]/90 backdrop-blur-md p-5 sm:p-6 shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <Radio className="w-4 h-4 text-amber-400 animate-pulse" />
                  <h2 className="font-cinzel text-xs sm:text-sm tracking-[0.22em] text-amber-200 uppercase">
                    Estado en Vivo del Consejo
                  </h2>
                </div>
                <div className="text-xs text-amber-200/75 flex items-center gap-3">
                  <span>
                    Pruebas superadas:{' '}
                    <strong className="text-amber-300">{passedCount} de 6</strong>
                  </span>
                  <span className="text-amber-500/35">|</span>
                  <span>
                    Juramentos sellados:{' '}
                    <strong className="text-emerald-300">{acceptedCount} de 6</strong>
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 rounded-full bg-amber-950/60 border border-amber-500/20 overflow-hidden mb-4">
                <div
                  className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-emerald-400 transition-all duration-700"
                  style={{ width: `${Math.max(4, (passedCount / 6) * 100)}%` }}
                />
              </div>

              {/* Live Roster Feed */}
              {passedList.length === 0 ? (
                <p className="text-xs sm:text-sm text-amber-100/55 italic text-center py-1">
                  Aún ningún elegido ha roto el sello… ¿Quién será el primero en demostrar su valía?
                </p>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] uppercase tracking-widest text-amber-300/70 mr-1">
                    Ya pasaron la prueba:
                  </span>
                  {passedList.map(({ profile, progress }) => (
                    <span
                      key={profile.id}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                        progress.stage === 'accepted'
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                          : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{profile.name}</span>
                      {progress.passedOrder && (
                        <span className="text-[10px] opacity-80">#{progress.passedOrder}</span>
                      )}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* The 6 Agents Grid */}
            <section>
              <div className="flex items-center justify-center gap-3 mb-6">
                <span className="h-[1px] w-10 sm:w-20 bg-gradient-to-r from-transparent to-amber-400/50" />
                <p className="text-[11px] sm:text-xs font-cinzel tracking-[0.3em] text-amber-300 uppercase text-center">
                  Selecciona tu Personaje
                </p>
                <span className="h-[1px] w-10 sm:w-20 bg-gradient-to-l from-transparent to-amber-400/50" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {CABALLEROS_PROFILES.map((profile) => {
                  const prog = progressMap[profile.id];
                  const isAccepted = prog.stage === 'accepted';
                  const isVerified = prog.stage === 'verified';
                  const isPassed = isAccepted || isVerified;
                  const isSelfUnlocked = localUnlocked.includes(profile.id);

                  return (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => handleSelectCaballero(profile)}
                      className={`group text-left relative rounded-2xl overflow-hidden transition-all duration-500 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400/60 ${
                        isAccepted
                          ? 'border-2 border-amber-400/80 bg-[#0b1512] shadow-[0_0_35px_rgba(212,175,55,0.2)] hover:-translate-y-1.5'
                          : isVerified
                          ? 'border border-amber-400/60 bg-[#0a1210] shadow-[0_0_24px_rgba(212,175,55,0.12)] hover:-translate-y-1.5'
                          : 'border border-amber-500/20 bg-[#080d0c] hover:border-amber-400/60 hover:-translate-y-1.5 shadow-xl'
                      }`}
                    >
                      {/* Top Dossier Strip */}
                      <div className="flex items-center justify-between px-4 py-2.5 border-b border-amber-500/15 bg-black/40">
                        <span className="text-[10px] font-cinzel tracking-[0.25em] text-amber-300/80 uppercase">
                          Expediente {profile.agentNumber}
                        </span>
                        <span className="text-[10px] font-cinzel tracking-[0.18em] text-amber-100/60 uppercase">
                          {profile.codename}
                        </span>
                      </div>

                      {/* Portrait Area */}
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#050807]">
                        <img
                          src={profile.portraitUrl}
                          alt={`${profile.name} — ${profile.codename}`}
                          className={`w-full h-full object-cover ${
                            profile.portraitPosition || 'object-top'
                          } transition-transform duration-700 group-hover:scale-105 ${
                            profile.isStyledFallback
                              ? 'contrast-110 saturate-[0.72] brightness-[0.86]'
                              : ''
                          } ${!isPassed ? 'brightness-[0.84] group-hover:brightness-100' : ''}`}
                        />

                        {/* Vignette gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#050807] via-[#050807]/25 to-transparent" />

                        {/* Corner reticle accents */}
                        <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-amber-400/50" />
                        <div className="absolute top-3 right-3 w-4 h-4 border-t border-r border-amber-400/50" />

                        {/* Live Status Stamp */}
                        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[calc(100%-2.5rem)] flex justify-center">
                          {isAccepted ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/90 border border-emerald-400/70 text-[10px] font-cinzel tracking-[0.18em] text-emerald-200 uppercase shadow-lg backdrop-blur-sm">
                              <Crown className="w-3 h-3 text-amber-300" />
                              <span>Digno · Caballero #{prog.passedOrder}</span>
                            </span>
                          ) : isVerified ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/90 border border-amber-400/70 text-[10px] font-cinzel tracking-[0.18em] text-amber-200 uppercase shadow-lg backdrop-blur-sm">
                              <Sparkles className="w-3 h-3 text-amber-300" />
                              <span>Prueba Superada #{prog.passedOrder}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/75 border border-amber-500/35 text-[10px] font-cinzel tracking-[0.18em] text-amber-200/80 uppercase backdrop-blur-sm">
                              <Lock className="w-3 h-3 text-amber-400" />
                              <span>Expediente Sellado</span>
                            </span>
                          )}
                        </div>

                        {/* Bottom Name & CTA overlay */}
                        <div className="absolute bottom-0 inset-x-0 p-5">
                          <h3 className="font-serif-title text-3xl text-amber-50 font-medium tracking-wide leading-none mb-3">
                            {profile.name}
                          </h3>

                          <div
                            className={`inline-flex items-center gap-2 text-[11px] font-cinzel tracking-[0.2em] uppercase transition-colors ${
                              isAccepted
                                ? 'text-emerald-300'
                                : 'text-amber-300 group-hover:text-amber-200'
                            }`}
                          >
                            {isPassed && isSelfUnlocked ? (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>Abrir mi Expediente</span>
                              </>
                            ) : isPassed ? (
                              <>
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span>Ya demostró su valía</span>
                              </>
                            ) : (
                              <>
                                <KeyRound className="w-3.5 h-3.5" />
                                <span>Iniciar Desafío →</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ================================================================
            VIEW 2: PERSONAL CHALLENGE ("LA PRUEBA DE DIGNIDAD")
            ================================================================ */}
        {viewMode === 'challenge' && selectedProfile && selectedProgress && (
          <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-400">
            <button
              type="button"
              onClick={handleBackToBoard}
              className="mb-6 inline-flex items-center gap-2 text-xs font-cinzel tracking-[0.2em] uppercase text-amber-300/80 hover:text-amber-200 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver al Consejo de los 6</span>
            </button>

            <div
              className={`rounded-3xl border border-amber-500/35 bg-[#09100e]/95 backdrop-blur-xl overflow-hidden shadow-[0_25px_70px_rgba(0,0,0,0.75)] ${
                shakeForm ? 'animate-[shake_0.4s_ease-in-out]' : ''
              }`}
            >
              {/* Header with mini portrait */}
              <div className="p-6 sm:p-8 border-b border-amber-500/20 bg-gradient-to-b from-amber-500/10 to-transparent flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
                <div className="relative w-24 h-32 rounded-xl overflow-hidden border-2 border-amber-400/70 shrink-0 shadow-lg">
                  <img
                    src={selectedProfile.portraitUrl}
                    alt={selectedProfile.name}
                    className={`w-full h-full object-cover ${
                      selectedProfile.portraitPosition || 'object-top'
                    } ${
                      selectedProfile.isStyledFallback
                        ? 'contrast-110 saturate-[0.72] brightness-[0.9]'
                        : ''
                    }`}
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[11px] font-cinzel tracking-[0.26em] text-amber-300 uppercase">
                    Expediente {selectedProfile.agentNumber} · {selectedProfile.codename}
                  </p>
                  <h2 className="font-serif-title text-3xl sm:text-4xl text-amber-50">
                    Prueba de Dignidad: {selectedProfile.name}
                  </h2>
                  <p className="text-xs text-amber-100/65">
                    {selectedProgress.stage !== 'locked'
                      ? `${selectedProfile.name} ya aprobó esta prueba (#${selectedProgress.passedOrder}). Si eres tú en otro dispositivo, ingresa tu clave para volver a abrir tu carta privada.`
                      : 'Solo el verdadero dueño de este expediente conoce la palabra que rompe este sello.'}
                  </p>
                </div>
              </div>

              {/* Challenge Body */}
              <form onSubmit={handleChallengeSubmit} className="p-6 sm:p-8 space-y-6">
                <div className="rounded-2xl border border-amber-400/25 bg-black/50 p-5 sm:p-6 space-y-3">
                  <div className="flex items-center gap-2 text-[11px] font-cinzel tracking-[0.24em] text-amber-300 uppercase">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Desafío Clasificado</span>
                  </div>
                  <p className="font-serif-title text-xl sm:text-2xl text-amber-50 leading-snug">
                    {selectedProfile.challengePrompt}
                  </p>
                  <p className="text-xs sm:text-sm text-amber-100/65 leading-relaxed">
                    {selectedProfile.challengeSubtext}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <label
                    htmlFor="caballero-secret-input"
                    className="block text-xs font-cinzel tracking-[0.22em] text-amber-200/90 uppercase"
                  >
                    Tu palabra clave
                  </label>
                  <input
                    id="caballero-secret-input"
                    type="text"
                    autoComplete="off"
                    autoFocus
                    value={answerInput}
                    onChange={(e) => {
                      setAnswerInput(e.target.value);
                      if (challengeError) setChallengeError(null);
                    }}
                    placeholder="Escribe aquí lo que solo tú y Raúl saben…"
                    className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-amber-500/35 text-amber-50 placeholder:text-amber-100/35 focus:outline-none focus:border-amber-300 focus:ring-2 focus:ring-amber-400/25 text-base transition-all"
                  />
                  <p className="text-[11px] text-amber-100/45">
                    No tiene que ser exacta en tildes ni mayúsculas — demuestra que realmente nos conocemos.
                  </p>
                </div>

                {challengeError && (
                  <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs sm:text-sm text-rose-200">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{challengeError}</span>
                  </div>
                )}

                {/* Progressive Classified Hint after 2 wrong tries */}
                {localFailedAttempts >= 2 && (
                  <div className="pt-1">
                    {!showHint ? (
                      <button
                        type="button"
                        onClick={() => setShowHint(true)}
                        className="text-xs font-cinzel tracking-[0.18em] uppercase text-amber-300/85 hover:text-amber-200 underline underline-offset-4 cursor-pointer"
                      >
                        ¿Necesitas una pista clasificada?
                      </button>
                    ) : (
                      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-400/35 text-xs sm:text-sm text-amber-100/90">
                        {selectedProfile.hint}
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-4 px-6 rounded-xl font-cinzel text-xs sm:text-sm tracking-[0.25em] uppercase font-semibold bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 text-[#07110e] hover:brightness-110 active:scale-[0.99] transition-all shadow-[0_10px_30px_rgba(212,175,55,0.28)] cursor-pointer"
                >
                  Verificar Identidad & Romper el Sello
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ================================================================
            VIEW 3: CINEMATIC UNLOCK TRANSITION
            ================================================================ */}
        {viewMode === 'unlocking' && selectedProfile && (
          <div className="min-h-[65vh] flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in duration-300">
            <div className="relative">
              <div className="absolute -inset-8 rounded-full bg-amber-400/25 blur-3xl animate-pulse" />
              <OrderCrestSvg className="w-28 h-28 relative animate-pulse" />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-cinzel tracking-[0.35em] text-emerald-300 uppercase">
                Identidad Verificada
              </p>
              <h2 className="font-serif-title text-4xl sm:text-5xl text-gold-foil">
                {selectedProfile.name}, eres digno.
              </h2>
              <p className="text-xs sm:text-sm text-amber-100/70 tracking-widest uppercase">
                Desclasificando tu Expediente Confidencial…
              </p>
            </div>
          </div>
        )}

        {/* ================================================================
            VIEW 4: UNLOCKED CONFIDENTIAL INVITATION DOSSIER
            ================================================================ */}
        {viewMode === 'dossier' && selectedProfile && selectedProgress && (
          <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleBackToBoard}
                className="inline-flex items-center gap-2 text-xs font-cinzel tracking-[0.2em] uppercase text-amber-300/80 hover:text-amber-200 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver al Consejo ({passedCount}/6)</span>
              </button>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-[11px] font-cinzel tracking-[0.18em] text-emerald-200 uppercase">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>
                  Aprobado {selectedProgress.passedOrder ? `#${selectedProgress.passedOrder} de 6` : ''}
                </span>
              </span>
            </div>

            {/* Confidential Dossier Card */}
            <article className="rounded-3xl border-2 border-amber-400/50 bg-[#09110f]/95 backdrop-blur-xl overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
              {/* Top Golden Banner */}
              <div className="px-6 py-4 bg-gradient-to-r from-amber-500/15 via-amber-400/20 to-amber-500/15 border-b border-amber-400/30 flex items-center justify-between flex-wrap gap-2">
                <span className="text-[11px] font-cinzel tracking-[0.28em] text-amber-200 uppercase">
                  Expediente Desclasificado · Nivel Oro
                </span>
                <span className="text-[11px] font-cinzel tracking-[0.22em] text-amber-300/90 uppercase">
                  {selectedProfile.codename}
                </span>
              </div>

              <div className="p-6 sm:p-10 space-y-8">
                {/* Portrait + Title */}
                <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                  <div className="relative shrink-0">
                    <div className="absolute -inset-2 rounded-2xl bg-amber-400/20 blur-xl" />
                    <div className="relative w-36 h-48 sm:w-40 sm:h-52 rounded-2xl p-1 narnia-gilded-frame overflow-hidden">
                      <img
                        src={selectedProfile.portraitUrl}
                        alt={selectedProfile.name}
                        className={`w-full h-full object-cover rounded-xl ${
                          selectedProfile.portraitPosition || 'object-top'
                        } ${
                          selectedProfile.isStyledFallback
                            ? 'contrast-110 saturate-[0.78] brightness-[0.92]'
                            : ''
                        }`}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-cinzel tracking-[0.28em] text-amber-300 uppercase">
                      Prueba de Dignidad Superada
                    </p>
                    <h2 className="font-serif-title text-4xl sm:text-5xl text-amber-50 leading-tight">
                      {selectedProfile.name}, eres digno de la Orden.
                    </h2>
                    <p className="text-sm sm:text-base text-amber-100/80 italic font-serif-title leading-relaxed">
                      «{selectedProfile.personalNote}»
                    </p>
                  </div>
                </div>

                {/* Official Groomsman Invitation */}
                <div className="rounded-2xl border border-amber-400/30 bg-black/45 p-6 sm:p-7 space-y-4 text-center">
                  <div className="flex justify-center">
                    <Crown className="w-7 h-7 text-amber-400" />
                  </div>
                  <p className="text-xs font-cinzel tracking-[0.28em] text-amber-300 uppercase">
                    La Verdadera Misión · 31 de Enero de 2027
                  </p>
                  <p className="text-sm sm:text-base text-amber-100/85 leading-relaxed max-w-xl mx-auto">
                    El <strong className="text-amber-200">31 de enero de 2027</strong> me caso con{' '}
                    <strong className="text-amber-200">María Camila</strong> en Copacabana,
                    Antioquia. Una misión de esta magnitud no se enfrenta solo: necesito a mis
                    hermanos de confianza a mi lado ese día.
                  </p>
                  <p className="font-serif-title text-2xl sm:text-3xl text-gold-foil pt-1">
                    ¿Aceptas ser uno de mis Caballeros de Honor?
                  </p>
                </div>

                {/* Classified Secret Meeting Notice */}
                <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/35 p-5 sm:p-6 flex flex-col sm:flex-row items-start gap-4">
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 shrink-0">
                    <CalendarClock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-cinzel text-xs sm:text-sm tracking-[0.22em] text-emerald-200 uppercase">
                      Convocatoria Exclusiva · Reunión Secreta del Consejo
                    </h3>
                    <p className="text-xs sm:text-sm text-amber-100/80 leading-relaxed">
                      <strong>Solo quienes aprueban esta prueba</strong> obtienen asiento en la{' '}
                      <strong className="text-amber-200">Reunión Secreta de Caballeros</strong>.
                      La fecha, hora y coordenadas exactas permanecen clasificadas y se te
                      informarán personalmente una vez confirmes tu lugar.
                    </p>
                  </div>
                </div>

                {/* The Knight's Oath */}
                <div className="space-y-3.5">
                  <h3 className="font-cinzel text-xs tracking-[0.26em] text-amber-300 uppercase">
                    Juramento del Caballero de Honor
                  </h3>
                  <div className="space-y-2.5">
                    {OATH_ITEMS.map((clause, idx) => {
                      const isChecked = checkedOaths[idx];
                      const disabled = selectedProgress.stage === 'accepted';
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={disabled}
                          onClick={() => {
                            if (disabled) return;
                            setCheckedOaths((prev) =>
                              prev.map((val, i) => (i === idx ? !val : val))
                            );
                          }}
                          className={`w-full text-left flex items-start gap-3 p-3.5 rounded-xl border transition-all ${
                            isChecked
                              ? 'bg-amber-500/15 border-amber-400/55 text-amber-50'
                              : 'bg-black/40 border-amber-500/20 text-amber-100/75 hover:border-amber-400/40'
                          } ${disabled ? 'cursor-default' : 'cursor-pointer'}`}
                        >
                          <span
                            className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                              isChecked
                                ? 'bg-amber-400 border-amber-300 text-[#07110e]'
                                : 'border-amber-400/50 bg-transparent'
                            }`}
                          >
                            {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>
                          <span className="text-xs sm:text-sm leading-relaxed">{clause}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Accept Mission CTA OR Confirmed Actions */}
                {selectedProgress.stage !== 'accepted' ? (
                  <div className="space-y-3 pt-2">
                    <button
                      type="button"
                      disabled={!checkedOaths.every(Boolean) || isAccepting}
                      onClick={handleAcceptMission}
                      className={`w-full py-4 px-6 rounded-xl font-cinzel text-xs sm:text-sm tracking-[0.24em] uppercase font-semibold transition-all ${
                        checkedOaths.every(Boolean)
                          ? 'bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 text-[#07110e] hover:brightness-110 shadow-[0_12px_35px_rgba(212,175,55,0.35)] cursor-pointer'
                          : 'bg-amber-950/50 border border-amber-500/25 text-amber-200/45 cursor-not-allowed'
                      }`}
                    >
                      {isAccepting
                        ? 'Sellando Juramento…'
                        : 'Acepto la Misión · Soy Caballero de Honor'}
                    </button>
                    {!checkedOaths.every(Boolean) && (
                      <p className="text-center text-[11px] text-amber-200/55">
                        Marca las 3 cláusulas del Juramento para sellar oficialmente tu aceptación.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-5 pt-2">
                    <div className="rounded-2xl border border-emerald-400/50 bg-emerald-950/50 p-5 text-center space-y-2">
                      <div className="inline-flex items-center gap-2 text-emerald-300 font-cinzel text-xs tracking-[0.24em] uppercase">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Juramento Sellado · Bienvenido a la Orden</span>
                      </div>
                      <p className="text-xs sm:text-sm text-amber-100/85">
                        Tu lugar como <strong className="text-amber-200">Caballero de Honor</strong>{' '}
                        ya aparece en vivo en el tablero de los 6. Quedas oficialmente convocado a
                        la <strong>Reunión Secreta</strong>.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        disabled={isGeneratingCred}
                        onClick={handleGenerateCredential}
                        className="py-3.5 px-5 rounded-xl font-cinzel text-xs tracking-[0.2em] uppercase font-semibold bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 text-[#07110e] hover:brightness-110 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>
                          {isGeneratingCred
                            ? 'Generando Credencial…'
                            : 'Descargar Mi Credencial'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleWhatsAppReport}
                        className="py-3.5 px-5 rounded-xl font-cinzel text-xs tracking-[0.2em] uppercase font-semibold bg-emerald-600/20 border border-emerald-400/50 text-emerald-200 hover:bg-emerald-600/30 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Reportarme por WhatsApp</span>
                      </button>
                    </div>

                    {credentialPreview && (
                      <div className="pt-2 flex flex-col items-center space-y-2">
                        <p className="text-[11px] font-cinzel tracking-[0.2em] text-amber-300/80 uppercase">
                          Tu Credencial Oficial (Descargada)
                        </p>
                        <img
                          src={credentialPreview.dataUrl}
                          alt={`Credencial Oficial de ${selectedProfile.name}`}
                          className="w-60 sm:w-72 rounded-xl border border-amber-400/50 shadow-2xl"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </article>
          </div>
        )}
      </main>

      {/* Discreet Footer with Admin Trigger for Raúl */}
      <footer className="relative z-10 border-t border-amber-500/15 py-6 px-4 text-center">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-amber-100/45">
          <span className="font-cinzel tracking-[0.22em] uppercase">
            La Orden de los Caballeros · Raúl Ernesto & María Camila · 2027
          </span>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 text-amber-200/40 hover:text-amber-300 transition-colors cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Panel de Control</span>
          </button>
        </div>
      </footer>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
      `}</style>
    </div>
  );
};
