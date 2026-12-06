import React from 'react';
import { Shirt } from 'lucide-react';
import { ChapterDivider, OrnateCorners } from './NarniaOrnaments';

interface DressCodeProps {
  title?: string;
  description?: string;
}

export const DressCode: React.FC<DressCodeProps> = () => {
  return (
    <section id="vestimenta" className="py-20 sm:py-24 px-4 narnia-parchment-deep relative overflow-hidden">
      {/* Subtle parchment vignette border */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(120,86,36,0.1)_100%)]" />

      <div className="max-w-4xl mx-auto text-center relative z-10">
        <ChapterDivider label="Capítulo IV · Código de Vestimenta" theme="parchment" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-900/10 border border-amber-800/25 text-amber-950 text-xs font-cinzel uppercase tracking-widest mb-3">
          <Shirt className="w-3.5 h-3.5 text-amber-800" />
          <span>Etiqueta del Reino</span>
        </div>

        <h2 className="font-serif-title text-3xl sm:text-5xl font-medium text-emerald-950 mb-3">
          Tu Esencia & Comodidad
        </h2>

        {/* Texto exacto pedido por Camila */}
        <p className="text-stone-700 text-base sm:text-xl max-w-xl mx-auto font-serif-title italic leading-relaxed mb-12">
          "Queremos que ese día puedas lucir con tu esencia, y disfrutes de la comodidad de ser tú."
        </p>

        {/* Tarjeta de Pergamino Real: las dos peticiones importantes y la nueva foto de Cami vestida de blanco */}
        <div className="relative bg-[#fbf6ea]/95 backdrop-blur-sm rounded-2xl p-6 sm:p-10 border-2 border-amber-800/25 shadow-[0_14px_40px_rgba(68,46,16,0.12)] max-w-3xl mx-auto text-left">
          <OrnateCorners variant="dark-gold" />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
            {/* Nueva Foto de Cami vestida de blanco en marco dorado */}
            <div className="md:col-span-5 flex flex-col items-center">
              <div className="p-2 rounded-2xl narnia-gilded-frame w-56 sm:w-64 group">
                <div className="relative w-full rounded-xl overflow-hidden aspect-[3/4] bg-stone-900">
                  <img
                    src="/media/cami-blanco-nuevo.jpg"
                    alt="María Camila vestida de blanco"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#071411]/95 via-[#071411]/55 to-transparent p-3.5 text-center">
                    <span className="text-[10px] font-cinzel uppercase tracking-[0.22em] text-amber-300 block font-semibold">
                      María Camila
                    </span>
                    <span className="text-[11px] text-amber-50/95 font-serif-title italic">
                      Blanco reservado para la novia
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dos deseos reales estilo crónica iluminada */}
            <div className="md:col-span-7 space-y-6">
              <div>
                <span className="text-xs font-cinzel uppercase tracking-[0.22em] text-amber-800 font-semibold block mb-1.5">
                  Decreto Real · Etiqueta de Cair Paravel
                </span>
                <h3 className="font-serif-title text-2xl sm:text-4xl font-medium text-emerald-950 leading-snug">
                  Dos pequeños deseos para nuestra celebración:
                </h3>
                <div className="mt-3 h-[1px] w-24 bg-gradient-to-r from-amber-700/60 via-amber-500/40 to-transparent" />
              </div>

              <div className="space-y-5">
                {/* Pasaje I */}
                <div className="flex items-start gap-4">
                  <span className="font-cinzel-decorative text-3xl sm:text-4xl font-bold text-amber-800/75 leading-none pt-0.5 select-none shrink-0">
                    I.
                  </span>
                  <div>
                    <h4 className="font-serif-title text-xl sm:text-2xl font-semibold text-emerald-950 mb-1.5">
                      En Armonía con Este Gran Día
                    </h4>
                    <p className="font-serif-title text-base sm:text-lg text-stone-700 leading-relaxed">
                      Como quien cruza el umbral hacia una noche inolvidable, te invitamos a elegir un atuendo acorde a la ocasión; es un día profundamente significativo y nos hará inmensamente felices celebrarlo contigo.
                    </p>
                  </div>
                </div>

                {/* Separador ornamental */}
                <div className="flex items-center gap-3 py-0.5">
                  <span className="h-[1px] flex-1 bg-gradient-to-r from-amber-800/25 to-transparent" />
                  <span className="text-amber-700/60 text-xs">✦</span>
                  <span className="h-[1px] flex-1 bg-gradient-to-l from-amber-800/25 to-transparent" />
                </div>

                {/* Pasaje II */}
                <div className="flex items-start gap-4">
                  <span className="font-cinzel-decorative text-3xl sm:text-4xl font-bold text-[#7c1d24]/85 leading-none pt-0.5 select-none shrink-0">
                    II.
                  </span>
                  <div>
                    <h4 className="font-serif-title text-xl sm:text-2xl font-semibold text-[#6e1218] mb-1.5">
                      Un Color Especial para la Novia
                    </h4>
                    <p className="font-serif-title text-base sm:text-lg text-stone-700 leading-relaxed">
                      Con todo cariño, te pedimos tener en cuenta que{' '}
                      <strong className="font-semibold text-[#6e1218]">
                        el color blanco está reservado exclusivamente para Cami
                      </strong>
                      .{' '}
                      <span className="italic font-semibold text-emerald-950">
                        Todos los demás colores de la creación
                      </span>{' '}
                      serán bienvenidos para llenar de vida y alegría esta celebración.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
