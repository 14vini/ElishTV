'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  LoaderCircle,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  TriangleAlert,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  getVideoLoadedFraction?(): number;
  getPlayerState?(): number;
  isMuted(): boolean;
  mute(): void;
  unMute(): void;
  getVolume?(): number;
  setVolume?(volume: number): void;
  destroy(): void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      width: string;
      height: string;
      playerVars: Record<string, string | number>;
      events: {
        onReady?: () => void;
        onStateChange?: (event: { data: number }) => void;
        onError?: (event: { data: number }) => void;
      };
    },
  ) => YTPlayer;
}

interface YTWindow extends Window {
  YT?: YTNamespace;
  onYouTubeIframeAPIReady?: () => void;
}

const API_SRC = 'https://www.youtube.com/iframe_api';
const API_TIMEOUT_MS = 15_000;
const STATE_ENDED = 0;
const STATE_PLAYING = 1;
const STATE_PAUSED = 2;
const STATE_BUFFERING = 3;

let apiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeApi(): Promise<YTNamespace> {
  const w = window as YTWindow;
  if (w.YT?.Player) return Promise.resolve(w.YT);

  if (!apiPromise) {
    apiPromise = new Promise<YTNamespace>((resolve, reject) => {
      let settled = false;
      const timeoutId = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        apiPromise = null;
        reject(new Error('YouTube API timed out'));
      }, API_TIMEOUT_MS);

      const finish = (fn: () => void) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeoutId);
        fn();
      };

      const previous = w.onYouTubeIframeAPIReady;
      w.onYouTubeIframeAPIReady = () => {
        previous?.();
        finish(() => {
          if (w.YT?.Player) {
            resolve(w.YT);
          } else {
            apiPromise = null;
            reject(new Error('YouTube API unavailable'));
          }
        });
      };

      if (!document.querySelector(`script[src="${API_SRC}"]`)) {
        const script = document.createElement('script');
        script.src = API_SRC;
        script.async = true;
        script.onerror = () => {
          script.remove();
          finish(() => {
            apiPromise = null;
            reject(new Error('YouTube API failed to load'));
          });
        };
        document.head.appendChild(script);
      }
    });
  }

  return apiPromise;
}

function formatTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds)) return '0:00';
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = String(safe % 60).padStart(2, '0');
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`;
  return `${minutes}:${seconds}`;
}

function describePlaybackError(code: number | null): string {
  switch (code) {
    case 2:
      return 'O identificador deste vídeo parece inválido.';
    case 5:
      return 'O player HTML5 não conseguiu reproduzir este vídeo.';
    case 100:
      return 'Este vídeo não está mais disponível no YouTube.';
    case 101:
    case 150:
      return 'O dono deste vídeo não permite reprodução incorporada em outros sites.';
    default:
      return 'O player do YouTube não respondeu. Você ainda pode assistir diretamente no YouTube.';
  }
}

const iconButton =
  'inline-flex size-10 shrink-0 items-center justify-center rounded-full text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/10 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

const rangeThumb =
  'appearance-none [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_1px_6px_rgba(0,0,0,0.55)] [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white';

export default function YouTubePlayer({
  videoId,
  title = 'Player de vídeo',
  variant = 'default',
  className,
}: {
  videoId: string;
  title?: string;
  variant?: 'default' | 'embed';
  className?: string;
}) {
  const openUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const isEmbed = variant === 'embed';
  const wrapperRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const keyHandlerRef = useRef<(event: KeyboardEvent) => void>(() => {});

  const [activatedId, setActivatedId] = useState<string | null>(() => (isEmbed ? videoId : null));
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [errorCode, setErrorCode] = useState<number | null>(null);
  const [playerState, setPlayerState] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(100);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const active = isEmbed || activatedId === videoId;
  const playing = playerState === STATE_PLAYING;
  const buffering = playerState === STATE_BUFFERING;
  const ended = playerState === STATE_ENDED;
  const showPoster = !isEmbed && !active;
  const showControls = active && !failed;
  const disabled = !ready;

  // Reset transient playback state whenever the video changes so the poster shows fresh.
  useEffect(() => {
    setReady(false);
    setFailed(false);
    setErrorCode(null);
    setPlayerState(null);
    setMuted(false);
    setVolume(100);
    setCurrent(0);
    setDuration(0);
    setBuffered(0);
  }, [videoId]);

  // Only mount / boot the YouTube iframe once active (poster click on default, immediately on embed).
  useEffect(() => {
    if (!active) return;
    const frame = frameRef.current;
    if (!frame) return;

    let cancelled = false;
    const mount = document.createElement('div');
    frame.replaceChildren(mount);

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        playerRef.current = new YT.Player(mount, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 1,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              const player = playerRef.current;
              if (cancelled || !player) return;
              setReady(true);
              setMuted(player.isMuted());
              setVolume(Math.round(player.getVolume?.() ?? 100));
              setDuration(player.getDuration());
              setBuffered(player.getVideoLoadedFraction?.() ?? 0);
              // Both paths start from a user gesture (poster click or embed page load), so try to autoplay.
              player.playVideo();
            },
            onStateChange: (event) => {
              if (cancelled) return;
              setPlayerState(event.data);
              const player = playerRef.current;
              if (!player) return;
              const nextDuration = player.getDuration();
              setDuration(nextDuration);
              setBuffered(player.getVideoLoadedFraction?.() ?? 0);
              if (event.data === STATE_ENDED) setCurrent(nextDuration);
              else if (event.data === STATE_PLAYING || event.data === STATE_PAUSED || event.data === STATE_BUFFERING) {
                setCurrent(player.getCurrentTime());
              }
            },
            onError: (event) => {
              if (cancelled) return;
              setFailed(true);
              setReady(false);
              setPlayerState(null);
              setErrorCode(typeof event?.data === 'number' ? event.data : null);
            },
          },
        });
      })
      .catch(() => {
        if (cancelled) return;
        setReady(false);
        setFailed(true);
      });

    return () => {
      cancelled = true;
      const player = playerRef.current;
      playerRef.current = null;
      try {
        player?.destroy();
      } catch {
        // The iframe may already be gone.
      }
      frame.replaceChildren();
    };
  }, [active, videoId, attempt]);

  // Poll time / buffered fraction while playback is running.
  useEffect(() => {
    if (!active || !ready || (playerState !== STATE_PLAYING && playerState !== STATE_BUFFERING)) return;
    const intervalId = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      setCurrent(player.getCurrentTime());
      setDuration(player.getDuration());
      setBuffered(player.getVideoLoadedFraction?.() ?? 0);
    }, 250);
    return () => window.clearInterval(intervalId);
  }, [active, ready, playerState]);

  useEffect(() => {
    setCanFullscreen(document.fullscreenEnabled === true);
    const onChange = () => setIsFullscreen(document.fullscreenElement === wrapperRef.current);
    document.addEventListener('fullscreenchange', onChange);
    onChange();
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Move focus to the player after activation so keyboard shortcuts work right away.
  useEffect(() => {
    if (!active || isEmbed) return;
    wrapperRef.current?.focus({ preventScroll: true });
  }, [active, isEmbed]);

  function startPlayback() {
    if (active) return;
    setReady(false);
    setFailed(false);
    setErrorCode(null);
    setPlayerState(null);
    setCurrent(0);
    setDuration(0);
    setBuffered(0);
    setActivatedId(videoId);
  }

  function retry() {
    setReady(false);
    setFailed(false);
    setErrorCode(null);
    setPlayerState(null);
    setCurrent(0);
    setDuration(0);
    setBuffered(0);
    setAttempt((value) => value + 1);
    wrapperRef.current?.focus({ preventScroll: true });
  }

  function togglePlay() {
    const player = playerRef.current;
    if (!player || !ready) return;
    if (playerState === STATE_PLAYING || playerState === STATE_BUFFERING) {
      player.pauseVideo();
      return;
    }
    if (playerState === STATE_ENDED) player.seekTo(0, true);
    player.playVideo();
  }

  function seekTo(seconds: number) {
    const player = playerRef.current;
    if (!player || !ready) return;
    const total = duration > 0 ? duration : player.getDuration();
    const limit = total > 0 ? total : Number.MAX_SAFE_INTEGER;
    const target = Math.min(limit, Math.max(0, seconds));
    player.seekTo(target, true);
    setCurrent(target);
  }

  function seekBy(delta: number) {
    const player = playerRef.current;
    if (!player || !ready) return;
    const now = player.getCurrentTime();
    seekTo((Number.isFinite(now) ? now : current) + delta);
  }

  function toggleMute() {
    const player = playerRef.current;
    if (!player || !ready) return;
    const currentVolume = player.getVolume?.() ?? volume;
    if (player.isMuted() || currentVolume === 0) {
      player.unMute();
      if (currentVolume === 0) player.setVolume?.(60);
      if (typeof player.getVolume === 'function') setVolume(Math.round(player.getVolume()));
      else setVolume(60);
    } else {
      player.mute();
    }
    setMuted(player.isMuted());
  }

  function changeVolume(next: number) {
    const player = playerRef.current;
    if (!player || !ready) return;
    const clamped = Math.min(100, Math.max(0, Math.round(next)));
    player.setVolume?.(clamped);
    if (clamped > 0) {
      if (player.isMuted()) player.unMute();
    } else {
      player.mute();
    }
    setVolume(clamped);
    setMuted(player.isMuted());
  }

  function toggleFullscreen() {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
      return;
    }
    if (typeof wrapper.requestFullscreen !== 'function') return;
    void wrapper.requestFullscreen().catch(() => undefined);
  }

  // Keep the latest handler in a ref so the global listener does not re-subscribe on every tick.
  useEffect(() => {
    keyHandlerRef.current = (event: KeyboardEvent) => {
      if (isEmbed || !active || failed) return;
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;

      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) return;
      }

      const wrapper = wrapperRef.current;
      if (!wrapper) return;
      const rect = wrapper.getBoundingClientRect();
      const inView =
        rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
      const hasFocus = wrapper.contains(document.activeElement);
      if (!inView && !hasFocus) return;

      const key = event.key;
      if (key === ' ' || key === 'Spacebar') {
        // Let focused buttons/links handle Space themselves to avoid double toggles.
        if (target?.closest('button, a, [role="button"]')) return;
        event.preventDefault();
        if (!event.repeat) togglePlay();
        return;
      }
      if (key === 'k' || key === 'K') {
        event.preventDefault();
        if (!event.repeat) togglePlay();
        return;
      }
      if (key === 'ArrowLeft') {
        event.preventDefault();
        seekBy(-10);
        return;
      }
      if (key === 'ArrowRight') {
        event.preventDefault();
        seekBy(10);
        return;
      }
      if (key === 'm' || key === 'M') {
        event.preventDefault();
        if (!event.repeat) toggleMute();
        return;
      }
      if (key === 'f' || key === 'F') {
        event.preventDefault();
        if (!event.repeat && canFullscreen) toggleFullscreen();
      }
    };
  });

  useEffect(() => {
    if (isEmbed || !active) return;
    const listener = (event: KeyboardEvent) => keyHandlerRef.current(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [active, isEmbed]);

  const seekMax = Math.max(0, Math.floor(duration));
  const seekValue = Math.min(Math.floor(current), seekMax);
  const progressPct = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;
  const bufferedPct = duration > 0 ? Math.min(100, Math.max(progressPct, buffered * 100)) : 0;
  const audibleVolume = muted ? 0 : volume;
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 50 ? Volume1 : Volume2;

  const seekStyle = {
    background: `linear-gradient(to right, #0a84ff 0%, #0a84ff ${progressPct}%, rgba(255,255,255,0.36) ${progressPct}%, rgba(255,255,255,0.36) ${bufferedPct}%, rgba(255,255,255,0.14) ${bufferedPct}%, rgba(255,255,255,0.14) 100%)`,
  };
  const volumeStyle = {
    background: `linear-gradient(to right, rgba(224,226,237,0.92) 0%, rgba(224,226,237,0.92) ${audibleVolume}%, rgba(255,255,255,0.16) ${audibleVolume}%, rgba(255,255,255,0.16) 100%)`,
  };

  const isMediaOnly = isEmbed || isFullscreen;

  return (
    <div
      ref={wrapperRef}
      role="region"
      aria-label={title}
      tabIndex={-1}
      className={cn(
        'flex flex-col bg-media text-on-media focus:outline-none',
        isEmbed
          ? 'h-dvh w-full'
          : cn(
              'w-full overflow-hidden rounded-xl border border-white/10 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.85)]',
              isFullscreen && 'rounded-none border-0',
            ),
        className,
      )}
    >
      <div
        className={cn(
          'relative w-full overflow-hidden bg-black',
          isMediaOnly ? 'min-h-0 flex-1' : 'aspect-video',
        )}
      >
        <div ref={frameRef} className="absolute inset-0 h-full w-full" />

        {showPoster ? (
          <>
            <button
              type="button"
              onClick={startPlayback}
              aria-label={`Reproduzir ${title} aqui no site`}
              className="group/poster absolute inset-0 z-10 block h-full w-full cursor-pointer overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={videoId}
                src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
                alt=""
                loading="lazy"
                decoding="async"
                onError={(event) => {
                  const img = event.currentTarget;
                  if (img.dataset.fallback === '1') {
                    img.style.visibility = 'hidden';
                    return;
                  }
                  img.dataset.fallback = '1';
                  img.src = `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;
                }}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover/poster:scale-[1.03]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-media via-media/35 to-media/10 transition-colors duration-state-change group-hover/poster:via-media/25"
              />
              <span
                aria-hidden="true"
                className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-media/70 px-2.5 py-1 font-label text-label-sm text-on-media backdrop-blur-sm sm:left-4 sm:top-4"
              >
                <span className="size-1.5 rounded-full bg-accent" />
                YouTube · assistir aqui
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <span className="inline-flex size-16 items-center justify-center rounded-full bg-white text-media shadow-[0_18px_45px_-12px_rgba(0,0,0,0.85)] ring-1 ring-white/40 transition-transform duration-state-change ease-state-change motion-safe:group-hover/poster:scale-110 sm:size-20">
                  <Play className="ml-1 size-7 sm:size-9" fill="currentColor" />
                </span>
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 sm:p-6"
              >
                <span className="line-clamp-2 max-w-3xl font-title text-title-lg text-on-media drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] sm:text-[22px] sm:leading-7">
                  {title}
                </span>
                <span className="font-label text-label-md text-on-media-variant">
                  Clique para carregar e assistir no player
                </span>
              </span>
            </button>
            <a
              href={openUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Abrir ${title} no YouTube`}
              className="absolute right-3 top-3 z-20 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 bg-media/70 px-3 font-label text-label-md text-on-media backdrop-blur-sm transition-colors duration-state-change hover:bg-media/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:right-4 sm:top-4"
            >
              <span className="hidden sm:inline">Abrir no YouTube</span>
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          </>
        ) : null}

        {active && !ready && !failed ? (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-[6] flex flex-col items-center justify-center gap-3 bg-media/95 px-4 text-center"
          >
            <LoaderCircle className="size-8 text-on-media-variant motion-safe:animate-spin" aria-hidden="true" />
            <span className="font-label text-label-md text-on-media-variant">Carregando player…</span>
          </div>
        ) : null}

        {active && ready && !failed ? (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={togglePlay}
            onDoubleClick={canFullscreen ? toggleFullscreen : undefined}
            className="absolute inset-0 z-[2] cursor-pointer bg-transparent focus:outline-none"
          />
        ) : null}

        {active && ready && !failed && buffering ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center bg-black/25"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-media/80 px-4 py-2 font-label text-label-md text-on-media shadow-lg backdrop-blur-sm">
              <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" />
              Carregando…
            </span>
          </div>
        ) : null}

        {active && ready && !failed && !playing && !buffering ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[3] flex items-center justify-center"
          >
            <span className="inline-flex size-16 items-center justify-center rounded-full bg-media/70 text-on-media shadow-[0_12px_32px_-8px_rgba(0,0,0,0.8)] ring-1 ring-white/25 backdrop-blur-sm sm:size-20">
              {ended ? (
                <RotateCcw className="size-7 sm:size-8" />
              ) : (
                <Play className="ml-1 size-7 sm:size-9" fill="currentColor" />
              )}
            </span>
          </span>
        ) : null}

        {failed ? (
          <div
            role="alert"
            className="absolute inset-0 z-[8] flex flex-col items-center justify-center gap-4 bg-media px-5 py-6 text-center"
          >
            <span
              aria-hidden="true"
              className="inline-flex size-12 items-center justify-center rounded-full bg-white/10 text-on-media"
            >
              <TriangleAlert className="size-6" />
            </span>
            <div className="flex max-w-md flex-col gap-1.5">
              <p className="font-title text-title-lg text-on-media">
                Não foi possível reproduzir este vídeo aqui.
              </p>
              <p className="font-body text-body-md text-on-media-variant">{describePlaybackError(errorCode)}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <a
                href={openUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-5 font-label text-label-lg text-media transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Abrir no YouTube
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={retry}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 px-4 font-label text-label-md text-on-media transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Tentar novamente
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {showControls ? (
        <div className="relative z-[5] flex flex-col gap-2.5 border-t border-white/10 bg-media px-3 py-3 sm:px-4 sm:py-3.5">
          <div className="flex items-center gap-2 sm:gap-3">
            <span
              aria-hidden="true"
              className="min-w-10 shrink-0 text-right font-label text-label-md tabular-nums text-on-media sm:min-w-12"
            >
              {formatTime(current)}
            </span>
            <input
              type="range"
              min={0}
              max={seekMax}
              step={1}
              value={seekValue}
              aria-label="Progresso do vídeo"
              aria-valuemin={0}
              aria-valuemax={seekMax}
              aria-valuenow={seekValue}
              aria-valuetext={`${formatTime(current)} de ${formatTime(duration)}`}
              disabled={!ready || duration <= 0}
              onChange={(event) => seekTo(Number(event.currentTarget.value))}
              style={seekStyle}
              className={cn(
                'h-1.5 min-w-0 flex-1 cursor-pointer rounded-full outline-none disabled:cursor-default disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-media',
                rangeThumb,
              )}
            />
            <span
              aria-hidden="true"
              className="min-w-10 shrink-0 text-left font-label text-label-md tabular-nums text-on-media-variant sm:min-w-12"
            >
              {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-0.5 sm:gap-1">
              <button
                type="button"
                aria-label="Voltar 10 segundos"
                title="Voltar 10s (←)"
                disabled={disabled}
                onClick={() => seekBy(-10)}
                className={iconButton}
              >
                <RotateCcw className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={playing ? 'Pausar' : ended ? 'Reproduzir novamente' : 'Reproduzir'}
                title={playing ? 'Pausar (Espaço)' : 'Reproduzir (Espaço)'}
                disabled={disabled}
                onClick={togglePlay}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-media transition-transform duration-state-change ease-state-change hover:bg-white/90 motion-safe:hover:scale-[1.04] motion-safe:active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-media"
              >
                {playing || buffering ? (
                  <Pause className="size-5" fill="currentColor" aria-hidden="true" />
                ) : ended ? (
                  <RotateCcw className="size-5" aria-hidden="true" />
                ) : (
                  <Play className="ml-0.5 size-5" fill="currentColor" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                aria-label="Avançar 10 segundos"
                title="Avançar 10s (→)"
                disabled={disabled}
                onClick={() => seekBy(10)}
                className={iconButton}
              >
                <RotateCw className="size-5" aria-hidden="true" />
              </button>

              <span className="mx-0.5 hidden h-6 w-px bg-white/10 sm:block" aria-hidden="true" />

              <button
                type="button"
                aria-label={muted || volume === 0 ? 'Ativar som' : 'Desativar som'}
                aria-pressed={muted || volume === 0}
                title="Som (M)"
                disabled={disabled}
                onClick={toggleMute}
                className={iconButton}
              >
                <VolumeIcon className="size-5" aria-hidden="true" />
              </button>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={audibleVolume}
                aria-label="Volume"
                aria-valuetext={`${audibleVolume}%`}
                disabled={disabled}
                onChange={(event) => changeVolume(Number(event.currentTarget.value))}
                style={volumeStyle}
                className={cn(
                  'hidden h-1 w-16 min-w-0 cursor-pointer rounded-full outline-none disabled:cursor-default disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-media sm:block lg:w-20',
                  rangeThumb,
                )}
              />
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <a
                href={openUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Abrir ${title} no YouTube`}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 font-label text-label-md text-on-media transition-colors duration-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="hidden sm:inline">Abrir no YouTube</span>
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
              {canFullscreen ? (
                <button
                  type="button"
                  aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                  title={isFullscreen ? 'Sair da tela cheia (F)' : 'Tela cheia (F)'}
                  onClick={toggleFullscreen}
                  className={iconButton}
                >
                  {isFullscreen ? (
                    <Minimize className="size-5" aria-hidden="true" />
                  ) : (
                    <Maximize className="size-5" aria-hidden="true" />
                  )}
                </button>
              ) : null}
            </div>
          </div>

          {!isEmbed ? (
            <div className="hidden items-center justify-between gap-gutter-md border-t border-white/10 pt-2 font-label text-label-sm text-on-media-variant/80 md:flex">
              <span>Espaço play/pause · ←/→ 10s · M som · F tela cheia</span>
              <span className="hidden lg:inline">Player YouTube incorporado</span>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
