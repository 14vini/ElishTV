'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Airplay,
  AudioLines,
  CaptionsOff,
  ChevronLeft,
  CirclePlay,
  List,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  RotateCw,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DEFAULT_ERA_ACCENT } from '@/lib/catalog';
import { cn, hexToRgba } from '@/lib/utils';
import EraDitherGradient from './EraDitherGradient';

export interface PlayerChapter {
  number: string;
  time: string;
  title: string;
  description: string;
  stage?: string;
  duration?: string;
}

export interface PlayerStageProps {
  title: string;
  image: string;
  imageAlt: string;
  backHref: string;
  accent?: string;
  venue?: string;
  totalDuration: string;
  chapters: PlayerChapter[];
}

function parseDurationToSeconds(value: string): number {
  const hours = /(\d+)\s*h/i.exec(value);
  const minutes = /(\d+)\s*m/i.exec(value);
  const seconds = /(\d+)\s*s/i.exec(value);
  return (
    (hours ? Number(hours[1]) * 3600 : 0) +
    (minutes ? Number(minutes[1]) * 60 : 0) +
    (seconds ? Number(seconds[1]) : 0)
  );
}

function parseTimeToSeconds(value: string): number {
  const parts = value.split(':').map((part) => Number.parseInt(part.trim(), 10));
  if (parts.length === 0 || parts.some((part) => Number.isNaN(part))) return 0;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');
}

function formatChapterNumber(number: string): string {
  return number.replace(/^CHAPTER/i, 'Chapter');
}

export default function PlayerStage({
  title,
  image,
  imageAlt,
  backHref,
  accent = DEFAULT_ERA_ACCENT,
  venue,
  totalDuration,
  chapters,
}: PlayerStageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(() =>
    parseTimeToSeconds(chapters[0]?.time ?? ''),
  );
  const [isPlaying, setIsPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [chaptersOpen, setChaptersOpen] = useState(true);
  const [airplayOn, setAirplayOn] = useState(false);
  const [pipOn, setPipOn] = useState(false);

  const totalSeconds = parseDurationToSeconds(totalDuration);
  const activeChapter = chapters[activeIndex];
  const currentLabel = activeChapter
    ? `${formatChapterNumber(activeChapter.number)} · ${activeChapter.title}`
    : 'Now Playing';
  const progress =
    totalSeconds > 0 ? Math.min(100, Math.max(0, (currentTime / totalSeconds) * 100)) : 0;

  function selectChapter(index: number) {
    const chapter = chapters[index];
    if (!chapter) return;
    setActiveIndex(index);
    setCurrentTime(parseTimeToSeconds(chapter.time));
  }

  function seek(delta: number) {
    const raw = currentTime + delta;
    const nextTime =
      totalSeconds > 0 ? Math.min(totalSeconds, Math.max(0, raw)) : Math.max(0, raw);
    setCurrentTime(nextTime);
    if (chapters.length === 0) return;
    let nextIndex = 0;
    chapters.forEach((chapter, index) => {
      if (parseTimeToSeconds(chapter.time) <= nextTime) nextIndex = index;
    });
    setActiveIndex(nextIndex);
  }

  return (
    <main
      aria-label={venue ? `${title} at ${venue}` : title}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-media text-on-media"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt={imageAlt} className="absolute inset-0 h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-media/75 via-transparent to-media/90" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 80% 50% at 50% -10%, ${hexToRgba(accent, 0.28)}, transparent 70%)`,
        }}
      />
      <EraDitherGradient accent={accent} variant="ambient" />

      <header className="relative z-20 mx-auto flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-gutter-md px-gutter-md pt-gutter-lg sm:px-page-margin">
        <div className="flex items-center gap-gutter-md">
          <Link
            href={backHref}
            aria-label="Back to film details"
            className="liquid-glass-dark inline-flex items-center gap-gutter-xs rounded-full border border-white/20 px-gutter-md py-2 font-label text-label-lg text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Back
          </Link>

          <div className="flex flex-col">
            <span className="font-title text-title-md text-on-media">{title}</span>
            <span className="font-label text-label-md text-on-media-variant tabular-nums">
              {currentLabel}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span
            className="liquid-glass-dark inline-flex items-center gap-gutter-xs rounded-full border border-white/15 px-gutter-md py-1.5 font-label text-label-sm text-on-media"
          >
            <AudioLines className="size-4 text-accent" aria-hidden="true" />
            SPATIAL AUDIO
          </span>

          <button
            type="button"
            aria-label="Toggle subtitles"
            aria-pressed={subtitlesOn}
            onClick={() => setSubtitlesOn((value) => !value)}
            className={cn(
              'liquid-glass-dark inline-flex size-10 items-center justify-center rounded-full border border-white/15 text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              subtitlesOn && 'bg-white/15',
            )}
          >
            {subtitlesOn ? (
              <Subtitles className="size-[18px]" aria-hidden="true" />
            ) : (
              <CaptionsOff className="size-[18px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            aria-expanded={chaptersOpen}
            aria-controls="chapters-drawer"
            onClick={() => setChaptersOpen((value) => !value)}
            className="liquid-glass-dark inline-flex items-center gap-gutter-xs rounded-full border border-white/20 px-gutter-md py-2 font-label text-label-md text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <List className="size-4" aria-hidden="true" />
            Chapters
          </button>
        </div>
      </header>

      <section className="relative z-20 mx-auto my-auto flex w-full max-w-[1360px] items-center justify-end px-gutter-md py-gutter-lg sm:px-page-margin">
        {chaptersOpen ? (
          <aside
            id="chapters-drawer"
            aria-label="Live Setlist Chapters"
            className="liquid-glass-dark atv-reveal atv-delay-1 flex w-full max-w-80 flex-col gap-gutter-sm rounded-xl border border-white/20 bg-media/75 p-gutter-md"
          >
            <div className="flex items-center justify-between px-gutter-xs">
              <h2 className="font-headline text-title-lg text-on-media">Setlist Chapters</h2>
              <span className="font-label text-label-sm text-on-media-variant tabular-nums">
                {chapters.length} LIVE
              </span>
            </div>

            {chapters.length > 0 ? (
              <div className="flex flex-col gap-gutter-xs">
                {chapters.map((chapter, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={`${chapter.number}-${chapter.title}`}
                      type="button"
                      aria-current={isActive ? 'true' : undefined}
                      onClick={() => selectChapter(index)}
                      className={cn(
                        'flex w-full items-center justify-between gap-gutter-sm rounded-md px-gutter-md py-2.5 text-left transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                        isActive
                          ? 'bg-inverse-surface text-inverse-on-surface'
                          : 'text-on-media hover:bg-white/10',
                      )}
                    >
                      <div className="flex flex-col">
                        <span className="font-title text-title-md">{chapter.title}</span>
                        <span className="font-label text-label-sm tabular-nums opacity-80">
                          {chapter.time} · {chapter.stage ?? chapter.description}
                        </span>
                      </div>
                      {isActive ? (
                        <Activity className="size-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <CirclePlay
                          className="size-4 shrink-0 text-on-media-variant"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="px-gutter-xs font-body text-body-md text-on-media-variant">
                No live chapters available for this film.
              </p>
            )}
          </aside>
        ) : null}
      </section>

      <footer className="relative z-20 mx-auto w-full max-w-[960px] px-gutter-md pb-gutter-xl sm:px-page-margin">
        <div
          className="liquid-glass-dark flex flex-col gap-gutter-md rounded-xl border border-white/20 px-gutter-lg py-gutter-md"
        >
          <div className="flex items-center gap-gutter-md">
            <span className="font-label text-label-md text-on-media tabular-nums">
              {formatTime(currentTime)}
            </span>
            <div
              role="progressbar"
              aria-label="Playback progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/20"
            >
              <div
                className="h-full rounded-full bg-accent transition-all duration-state-change ease-state-change"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="font-label text-label-md text-on-media-variant tabular-nums">
              {formatTime(totalSeconds)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                aria-label={muted ? 'Unmute' : 'Mute'}
                aria-pressed={muted}
                onClick={() => setMuted((value) => !value)}
                className="inline-flex size-10 items-center justify-center rounded-full text-on-media transition-colors duration-state-change hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {muted ? (
                  <VolumeX className="size-5" aria-hidden="true" />
                ) : (
                  <Volume2 className="size-5" aria-hidden="true" />
                )}
              </button>
              <span className="font-label text-label-sm text-on-media-variant">
                4K DOLBY VISION
              </span>
            </div>

            <div className="flex items-center gap-gutter-md">
              <button
                type="button"
                aria-label="Rewind 10 seconds"
                onClick={() => seek(-10)}
                className="relative inline-flex size-10 items-center justify-center rounded-full text-on-media transition-colors duration-state-change hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <RotateCcw className="size-5" aria-hidden="true" />
                <span
                  className="pointer-events-none absolute font-label text-[9px] font-semibold"
                  aria-hidden="true"
                >
                  10
                </span>
              </button>

              <button
                type="button"
                aria-label={isPlaying ? 'Pause' : 'Play'}
                onClick={() => setIsPlaying((value) => !value)}
                className="inline-flex size-12 items-center justify-center rounded-full bg-inverse-surface text-inverse-on-surface shadow-[0_8px_20px_-6px_rgba(255,255,255,0.28)] transition-transform duration-state-change ease-state-change hover:scale-[1.04] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transform-none"
              >
                {isPlaying ? (
                  <Pause className="size-5" fill="currentColor" aria-hidden="true" />
                ) : (
                  <Play className="size-5" fill="currentColor" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                aria-label="Forward 10 seconds"
                onClick={() => seek(10)}
                className="relative inline-flex size-10 items-center justify-center rounded-full text-on-media transition-colors duration-state-change hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <RotateCw className="size-5" aria-hidden="true" />
                <span
                  className="pointer-events-none absolute font-label text-[9px] font-semibold"
                  aria-hidden="true"
                >
                  10
                </span>
              </button>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                aria-label="AirPlay"
                aria-pressed={airplayOn}
                onClick={() => setAirplayOn((value) => !value)}
                className={cn(
                  'inline-flex size-10 items-center justify-center rounded-full text-on-media transition-colors duration-state-change hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                  airplayOn && 'bg-white/15',
                )}
              >
                <Airplay className="size-[18px]" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Picture in Picture"
                aria-pressed={pipOn}
                onClick={() => setPipOn((value) => !value)}
                className={cn(
                  'inline-flex size-10 items-center justify-center rounded-full text-on-media transition-colors duration-state-change hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                  pipOn && 'bg-white/15',
                )}
              >
                <PictureInPicture2 className="size-[18px]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
