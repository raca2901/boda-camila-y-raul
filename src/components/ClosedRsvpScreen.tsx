import React from 'react';
import { Clock, LogOut } from 'lucide-react';
import type { Guest } from '../types/wedding';
import { OrnateCorners } from './NarniaOrnaments';

interface ClosedRsvpScreenProps {
  guest: Guest;
  onExitGuest: () => void;
}

export const ClosedRsvpScreen: React.FC<ClosedRsvpScreenProps> = ({
  guest,
  onExitGuest,
}) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16 narnia-night text-amber-50 relative overflow-hidden">
      {/* Fondo sutil del bosque de Narnia */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-25 pointer-events-none"
        style={{ backgroundImage: "url('/media/narnia-forest-lantern.jpg')" }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 35%, rgba(212,175,55,0.16) 0%, rgba(7,20,17,0.82) 55%, rgba(5,13,11,0.98) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg mx-auto">
        <div className="relative bg-[#fbf6ea]/95 backdrop-blur-md text-stone-800 p-8 sm:p-11 pt-14 sm:pt-16 rounded-2xl border-2 border-amber-800/35 shadow-[0_24px_70px_rgba(0,0,0,0.6)] text-center">
          <OrnateCorners variant="dark-gold" />

          {/* Sello de lacre real */}
          <div className="absolute -top-7 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full wax-seal border-2 border-amber-300/60 flex items-center justify-center z-20">
            <span className="font-cinzel-decorative text-xs text-amber-200 font-bold tracking-wider">
              R&C
            </span>
          </div>

          <div className="relative z-10 space-y-5">
            <span className="text-[11px] font-cinzel uppercase tracking-[0.22em] text-amber-800 font-semibold block">
              Invitación para · {guest.name}
            </span>

            <div className="w-16 h-16 rounded-full bg-amber-900/10 text-amber-800 border-2 border-amber-800/30 flex items-center justify-center mx-auto">
              <Clock className="w-8 h-8" />
            </div>

            <p className="font-serif-title text-lg sm:text-xl text-stone-700 leading-relaxed">
              Te contamos que el{' '}
              <strong className="font-semibold text-emerald-950">26 de diciembre</strong>{' '}
              cerramos la lista de confirmación y, como no recibimos tu respuesta, asumimos con mucho cariño que esta vez no nos podrás acompañar.
            </p>

            <div className="pt-2">
              <div className="h-[1px] w-24 mx-auto bg-gradient-to-r from-transparent via-amber-800/40 to-transparent mb-3" />
              <p className="font-serif-title italic text-base text-emerald-950">
                Raúl Ernesto &amp; María Camila
              </p>
            </div>
          </div>
        </div>

        {/* Acción discreta inferior */}
        <div className="mt-6 flex items-center justify-center text-xs font-cinzel">
          <button
            type="button"
            onClick={onExitGuest}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-950/70 hover:bg-emerald-900/80 text-amber-200/85 border border-amber-400/25 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salir</span>
          </button>
        </div>
      </div>
    </div>
  );
};
