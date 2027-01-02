import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Era } from '@/lib/catalog';
import { eraCoverById } from '@/lib/era-covers';
import { getEraTitleClass } from '@/lib/era-brand';
import SectionHeader from './SectionHeader';

/**
 * "Explorar por era" em cards full-bleed de paisagem: capa oficial desfocada ao fundo,
 * cor dominante da era por cima, numeral, anos e título na tipografia da era.
 */
export default function EraShowcase({ eras }: { eras: Era[] }) {
  return (
    <section aria-label="Explorar por era" className="flex flex-col gap-gutter-md">
      <SectionHeader
        title="Explorar por era"
        href="/eras"
        subtitle="Quatro capítulos, quatro identidades visuais — entre em cada era."
      />

      <div className="grid gap-gutter-md sm:grid-cols-2">
        {eras.map((era) => {
          const cover = eraCoverById[era.id];
          return (
            <Link
              key={era.id}
              href={`/eras?era=${era.id}`}
              className="group relative isolate flex aspect-[16/10] min-h-[210px] w-full flex-col overflow-hidden rounded-2xl border border-outline-variant/25 bg-media text-on-media focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:aspect-[16/9]"
            >
              {/* Capa oficial desfocada em tela cheia (paisagem). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cover?.src ?? era.image}
                alt=""
                aria-hidden="true"
                loading="lazy"
                draggable={false}
                className="absolute inset-0 -z-10 h-full w-full scale-[1.4] object-cover opacity-75 saturate-150 blur-2xl transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.5] group-hover:opacity-90"
              />
              {/* Cor dominante da era: vitral colorido sobre a capa desfocada. */}
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10"
                style={{
                  backgroundImage: `linear-gradient(135deg, color-mix(in srgb, ${era.color} 68%, #05070c) 0%, color-mix(in srgb, ${era.color} 32%, rgba(5,7,12,0.82)) 48%, rgba(5,7,12,0.92) 100%)`,
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/25 to-black/10"
              />

              {/* Numeral romano gigante como marca-d'água. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2 -bottom-[0.16em] z-0 font-display text-[clamp(5.5rem,10vw,9rem)] leading-[0.72] font-black tracking-tight text-white/[0.09] tabular-nums select-none"
              >
                {era.numeral.replace(/^ERA\s*/i, '')}
              </span>

              <div className="relative z-10 flex h-full flex-col justify-between gap-gutter-sm p-gutter-md sm:p-gutter-lg">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-2.5 py-1 font-label text-label-sm tracking-[0.14em] text-white uppercase backdrop-blur-sm">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full"
                      style={{
                        backgroundColor: era.color,
                        boxShadow: `0 0 10px ${era.color}`,
                      }}
                    />
                    {era.numeral}
                  </span>
                  <span className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white opacity-80 backdrop-blur-sm transition-[translate,opacity,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:bg-white/20 group-hover:opacity-100">
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <p className="font-label text-label-md text-white/75 tabular-nums">{era.years}</p>
                  <h3
                    className={`text-balance ${getEraTitleClass(era.id)}`}
                    style={
                      {
                        '--era-accent': era.color,
                        color: `color-mix(in srgb, ${era.color} 42%, #ffffff)`,
                        fontSize: 'clamp(1.5rem, 2.9vw, 2.6rem)',
                        textShadow: '0 2px 20px rgba(0, 0, 0, 0.5)',
                      } as React.CSSProperties
                    }
                  >
                    {era.title}
                  </h3>
                  <p className="hidden max-w-md font-body text-body-md text-pretty text-white/75 lg:line-clamp-2">
                    {era.description}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
