import { Film, Sparkles } from 'lucide-react';
import { ChapterDivider, OrnateCorners } from './NarniaOrnaments';

export const Gallery: React.FC = () => {
  return (
    <section id="galeria" className="py-20 sm:py-24 px-4 narnia-night text-amber-50 relative overflow-hidden">
      {/* Atmospheric candlelight glow & subtle starfield */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-12 left-1/4 w-96 h-96 bg-amber-500/8 rounded-full blur-3xl" />
        <div className="absolute bottom-12 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl" />
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fde68a_1px,transparent_1px)] [background-size:36px_36px]" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header — Galería Real de Cair Paravel */}
        <div className="text-center mb-14">
          <ChapterDivider label="Capítulo II · Galería de Cair Paravel" theme="dark" />

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-200 text-xs font-cinzel uppercase tracking-widest mb-4">
            <Film className="w-3.5 h-3.5 text-amber-400" />
            <span>Nuestro Recuerdo</span>
          </div>

          <h2 className="font-serif-title text-3xl sm:text-4xl md:text-5xl font-light text-amber-50 max-w-3xl mx-auto leading-tight">
            Queremos compartir este momento tan especial contigo
          </h2>
        </div>

        {/* Video Especial de la Propuesta */}
        <div className="relative bg-[#0c1e19]/90 backdrop-blur-md rounded-2xl p-6 sm:p-9 border border-amber-400/35 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
          <OrnateCorners variant="gold" />

          <div className="flex flex-col md:flex-row items-center gap-7 relative z-10">
            <div className="w-full md:w-1/2 p-1.5 rounded-2xl narnia-gilded-frame">
              <div className="rounded-xl overflow-hidden bg-black aspect-video relative">
                <video
                  src="/media/video-propuesta.mp4"
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover bg-black"
                />
              </div>
            </div>

            <div className="w-full md:w-1/2 space-y-4 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-400/15 border border-amber-300/35 text-amber-200 text-[11px] font-cinzel uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Video de la Propuesta</span>
              </div>

              <h3 className="font-serif-title text-2xl sm:text-3xl font-normal text-amber-50 leading-snug">
                Ese fue el lugar donde Rau le pidió a Cami que fuera su esposa.
              </h3>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
