'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { ExternalLink, Info, Play } from 'lucide-react';
import { getEraTitleClass } from '@/lib/era-brand';
import type { MusicVideoCard } from '@/lib/music-videos';
import { cn, hexToRgba } from '@/lib/utils';
import ThumbnailImg from './ThumbnailImg';

const stageButtonBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 font-label text-label-md whitespace-nowrap transition-[transform,background-color,border-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-media sm:px-5 sm:text-label-lg';
const stageButtonPrimary = 'bg-white text-media shadow-[0_14px_34px_-14px_rgba(0,0,0,0.85)] hover:bg-white/90';
const stageButtonGlass =
  'border border-white/20 bg-black/45 text-on-media backdrop-blur-sm hover:border-white/35 hover:bg-black/70';
const stageButtonGhost = 'text-on-media-variant hover:bg-white/10 hover:text-on-media';

/**
 * Palco estilo Apple TV: monitor 16:9 com perspectiva 3D sutil, moldura arredondada,
 * glow na cor da era e troca animada (flip/fade/slide) a cada clipe selecionado nas gavetas.
 */
export default function ClipStage({
  video,
  index,
  total,
}: {
  video: MusicVideoCard;
  index: number;
  total: number;
}) {
  const eraTitleClass = getEraTitleClass(video.film.eraId);
  // O palco é sempre escuro (sobre mídia): mantém o mix do título legível também no tema claro.
  const eraVars = { '--era-accent': video.accent, '--on-surface': '#e0e2ed' } as CSSProperties;
  const meta = `${video.year} · ${video.albumTitle}`;
  const youtubeUrl = video.youtubeId ? `https://www.youtube.com/watch?v=${video.youtubeId}` : null;

  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      <Link href={`/films/${video.slug}#player`} className={cn(stageButtonBase, stageButtonPrimary)}>
        <Play className="size-4 translate-x-px" fill="currentColor" aria-hidden="true" />
        Assistir agora
      </Link>
      {youtubeUrl ? (
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(stageButtonBase, stageButtonGlass)}
          aria-label={`Abrir ${video.title} no YouTube`}
        >
          <span>Abrir no YouTube</span>
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      ) : null}
      <Link href={`/films/${video.slug}`} className={cn(stageButtonBase, stageButtonGlass)}>
        <Info className="size-4" aria-hidden="true" />
        Detalhes
      </Link>
    </div>
  );

  return (
    <section aria-label="Palco do clipe selecionado" className="relative mx-auto w-full max-w-[960px]">
      <style>{`
        @keyframes atvClipStageIn {
          0% {
            opacity: 0;
            transform: translate3d(0, 16px, -70px) rotateX(7deg) rotateY(-7deg) scale(0.965);
          }
          60% {
            opacity: 1;
          }
          100% {
            opacity: 1;
            transform: none;
          }
        }
        .atv-clip-stage {
          animation: atvClipStageIn 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
          transform-origin: 50% 70%;
          will-change: transform, opacity;
        }
        @media (prefers-reduced-motion: reduce) {
          .atv-clip-stage {
            animation: none !important;
          }
        }
      `}</style>

      {/* Luz indireta na cor da era atrás do monitor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-2 -top-8 -bottom-8 -z-10 rounded-[44px] opacity-80 blur-3xl transition-[background] duration-700 motion-reduce:transition-none sm:-inset-x-6"
        style={{
          background: `radial-gradient(58% 56% at 50% 48%, ${hexToRgba(video.accent, 0.38)} 0%, transparent 72%)`,
        }}
      />

      <div className="[perspective:1600px]">
        <div
          className="relative overflow-hidden rounded-[26px] border border-white/10 bg-media text-on-media [transform-style:preserve-3d] motion-safe:lg:[transform:rotateX(1.1deg)]"
          style={{
            boxShadow: `0 36px 90px -36px ${hexToRgba(video.accent, 0.62)}, 0 26px 60px -30px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.14)`,
          }}
        >
          <div className="relative aspect-video w-full overflow-hidden bg-media">
            <div key={`${video.slug}-stage`} className="atv-clip-stage absolute inset-0">
              <ThumbnailImg
                key={`${video.slug}-stage-img`}
                src={video.thumbnail}
                fallbackSrc={video.fallbackThumbnail}
                alt=""
                loading="eager"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-media/55 via-transparent to-media/35"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 hidden bg-gradient-to-t from-media via-media/75 to-transparent sm:block"
              />

              {/* Chips superiores */}
              <div className="absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2 sm:inset-x-5 sm:top-5">
                <span className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 font-label text-label-sm text-on-media backdrop-blur-sm">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: video.accent }}
                  />
                  No palco
                  <span className="text-on-media-variant tabular-nums">
                    {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
                  </span>
                </span>
                <span className="inline-flex min-h-7 items-center gap-1.5 rounded-full bg-media/75 px-2.5 font-label text-label-sm text-on-media backdrop-blur-sm tabular-nums">
                  {video.year}
                  {video.duration ? (
                    <>
                      <span aria-hidden="true" className="size-0.5 rounded-full bg-on-media-variant/70" />
                      {video.duration}
                    </>
                  ) : null}
                </span>
              </div>

              {/* Conteúdo sobre o monitor (desktop/tablet) */}
              <div className="absolute inset-x-0 bottom-0 z-10 hidden flex-col gap-3 p-5 pt-20 sm:flex lg:gap-4 lg:p-7 lg:pt-24">
                <div className="flex min-w-0 flex-col gap-1.5">
                  <h2
                    className={cn(
                      'max-w-[44rem] text-balance text-[clamp(1.7rem,3vw,2.4rem)] leading-[1.05] [text-shadow:0_2px_18px_rgba(0,0,0,0.6)]',
                      eraTitleClass,
                    )}
                    style={eraVars}
                  >
                    {video.title}
                  </h2>
                  <p className="line-clamp-1 font-label text-label-md text-on-media-variant tabular-nums">
                    {meta}
                  </p>
                </div>
                {video.film.description ? (
                  <p className="hidden max-w-[38rem] font-body text-body-md text-pretty text-on-media-variant/95 lg:line-clamp-2">
                    {video.film.description}
                  </p>
                ) : null}
                {actions}
              </div>
            </div>
          </div>

          {/* Painel compacto no mobile (mantém título e ações legíveis sem cobrir o vídeo) */}
          <div
            key={`${video.slug}-stage-mobile`}
            className="atv-clip-stage flex flex-col gap-3 border-t border-white/10 bg-media p-4 sm:hidden"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <h2
                className={cn(
                  'text-balance text-[clamp(1.5rem,6.4vw,1.9rem)] leading-[1.08]',
                  eraTitleClass,
                )}
                style={eraVars}
              >
                {video.title}
              </h2>
              <p className="font-label text-label-md text-on-media-variant tabular-nums">{meta}</p>
            </div>
            {video.film.description ? (
              <p className="line-clamp-2 font-body text-body-md text-pretty text-on-media-variant/95">
                {video.film.description}
              </p>
            ) : null}
            {actions}
          </div>
        </div>
      </div>
    </section>
  );
}
