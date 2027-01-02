'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
import { isTouchLikeDevice } from '@/lib/device';
import {
  findWatchProgress,
  saveWatchProgress,
  type WatchProgressMeta,
} from '@/lib/watch-progress';

type PlayerVariant = 'default' | 'theater' | 'embed';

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
const CONTROLS_HIDE_DELAY_MS = 2500;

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

function hasFocusVisible(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  try {
    return target.matches(':focus-visible');
  } catch {
    return true;
  }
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
  'inline-flex size-9 shrink-0 items-center justify-center rounded-full text-white/90 transition-colors duration-state-change ease-state-change hover:bg-white/15 hover:text-white disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:size-10';

const rangeThumb =
  'appearance-none [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_1px_6px_rgba(0,0,0,0.6)] [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white';

const posterPill =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-3 font-label text-label-md text-on-media backdrop-blur-sm transition-colors duration-state-change ease-state-change hover:border-white/35 hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70';

export default function YouTubePlayer({
  videoId,
  title = 'Player de vídeo',
  variant = 'default',
  className,
  progressMeta,
}: {
  videoId: string;
  title?: string;
  variant?: PlayerVariant;
  className?: string;
  /** Quando presente, salva o progresso real no navegador e retoma de onde parou. */
  progressMeta?: WatchProgressMeta;
}) {
  const openUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const isEmbed = variant === 'embed';
  const isImmersive = variant !== 'default';
  const wrapperRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const keyHandlerRef = useRef<(event: KeyboardEvent) => void>(() => {});
  const hideTimerRef = useRef<number | null>(null);
  const progressMetaRef = useRef(progressMeta);
  progressMetaRef.current = progressMeta;
  const pendingResumeRef = useRef<number | null>(null);
  const resumedRef = useRef(false);
  const lastProgressSaveRef = useRef(0);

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
  const [hasFinePointer, setHasFinePointer] = useState(false);
  const [touchLike, setTouchLike] = useState(() => isTouchLikeDevice());
  const [controlFocused, setControlFocused] = useState(false);
  const [controlsPinned, setControlsPinned] = useState(true);

  const active = isEmbed || activatedId === videoId;
  const playing = playerState === STATE_PLAYING;
  const buffering = playerState === STATE_BUFFERING;
  const ended = playerState === STATE_ENDED;
  const showPoster = !isEmbed && !active;
  // Em celulares/Safari o vídeo é controlado pelo player nativo do YouTube:
  // o WebKit só inicia a reprodução com toque direto no iframe.
  const showControls = active && ready && !failed && !touchLike;
  const disabled = !ready;
  // Only auto-hide on fine-pointer (mouse) devices, while playing and not keyboard-focused inside the controls.
  const canAutoHide = showControls && playing && !isEmbed && hasFinePointer && !controlFocused;
  const controlsVisible = showControls && (controlsPinned || !canAutoHide);
  const immersiveChrome = isImmersive || isFullscreen;

  const autoHideRef = useRef(false);
  autoHideRef.current = canAutoHide;

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const wakeControls = useCallback(() => {
    setControlsPinned(true);
    clearHideTimer();
    if (autoHideRef.current) {
      hideTimerRef.current = window.setTimeout(() => setControlsPinned(false), CONTROLS_HIDE_DELAY_MS);
    }
  }, [clearHideTimer]);

  useEffect(() => {
    clearHideTimer();
    setControlsPinned(true);
    if (!canAutoHide) return;
    hideTimerRef.current = window.setTimeout(() => setControlsPinned(false), CONTROLS_HIDE_DELAY_MS);
    return clearHideTimer;
  }, [canAutoHide, clearHideTimer]);

  useEffect(() => clearHideTimer, [clearHideTimer]);

  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setHasFinePointer(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const coarse = window.matchMedia('(hover: none), (pointer: coarse)');
    const update = () => setTouchLike(isTouchLikeDevice());
    update();
    coarse.addEventListener('change', update);
    return () => coarse.removeEventListener('change', update);
  }, []);

  // Reset transient playback state whenever the video changes so the poster shows fresh.
  useEffect(() => {
    setActivatedId(isEmbed ? videoId : null);
    setReady(false);
    setFailed(false);
    setErrorCode(null);
    setPlayerState(null);
    setMuted(false);
    setVolume(100);
    setCurrent(0);
    setDuration(0);
    setBuffered(0);
    setControlFocused(false);
    setControlsPinned(true);
  }, [videoId, isEmbed]);

  // Only mount / boot the YouTube iframe once active (poster click on default/theater, immediately on embed).
  useEffect(() => {
    if (!active) return;
    const frame = frameRef.current;
    if (!frame) return;

    let cancelled = false;
    const mount = document.createElement('div');
    frame.replaceChildren(mount);

    // Retoma de onde parou (fração salva no navegador) quando o vídeo tem progresso salvo.
    const metaAtMount = progressMetaRef.current;
    const savedAtMount = metaAtMount ? findWatchProgress(metaAtMount.slug) : null;
    pendingResumeRef.current =
      savedAtMount && savedAtMount.progress > 0.02 && savedAtMount.progress < 0.95
        ? savedAtMount.progress
        : null;
    resumedRef.current = false;
    lastProgressSaveRef.current = 0;

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        playerRef.current = new YT.Player(mount, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: touchLike ? 0 : 1,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            controls: touchLike ? 1 : 0,
            disablekb: touchLike ? 0 : 1,
            fs: touchLike ? 1 : 0,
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
              const readyDuration = player.getDuration();
              setDuration(readyDuration);
              setBuffered(player.getVideoLoadedFraction?.() ?? 0);
              const resumeAt = pendingResumeRef.current;
              if (resumeAt !== null && readyDuration > 0) {
                const target = readyDuration * resumeAt;
                try {
                  player.seekTo(target, true);
                  setCurrent(target);
                  resumedRef.current = true;
                } catch {
                  // Tenta novamente quando a reprodução começar.
                }
              }
              // No toque, o usuário inicia pelo botão nativo do YouTube dentro do iframe.
              if (!touchLike) player.playVideo();
            },
            onStateChange: (event) => {
              if (cancelled) return;
              setPlayerState(event.data);
              const player = playerRef.current;
              if (!player) return;
              const nextDuration = player.getDuration();
              setDuration(nextDuration);
              setBuffered(player.getVideoLoadedFraction?.() ?? 0);
              const nextTime =
                event.data === STATE_ENDED ? nextDuration : player.getCurrentTime();
              if (event.data === STATE_ENDED) setCurrent(nextDuration);
              else if (event.data === STATE_PLAYING || event.data === STATE_PAUSED || event.data === STATE_BUFFERING) {
                setCurrent(nextTime);
              }

              const resumeAt = pendingResumeRef.current;
              if (
                !resumedRef.current &&
                resumeAt !== null &&
                nextDuration > 0 &&
                (event.data === STATE_PLAYING || event.data === STATE_BUFFERING)
              ) {
                const target = nextDuration * resumeAt;
                try {
                  player.seekTo(target, true);
                  setCurrent(target);
                } catch {
                  // Ignora: o player continua do início.
                }
                resumedRef.current = true;
              }

              const meta = progressMetaRef.current;
              if (
                meta &&
                nextDuration > 0 &&
                (event.data === STATE_PAUSED || event.data === STATE_ENDED) &&
                Number.isFinite(nextTime)
              ) {
                saveWatchProgress(meta, nextTime / nextDuration);
                lastProgressSaveRef.current = Date.now();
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
      const meta = progressMetaRef.current;
      if (player && meta) {
        try {
          const total = player.getDuration();
          const time = player.getCurrentTime();
          if (total > 0 && time > 0) saveWatchProgress(meta, time / total);
        } catch {
          // Player já desmontado.
        }
      }
      playerRef.current = null;
      try {
        player?.destroy();
      } catch {
        // The iframe may already be gone.
      }
      frame.replaceChildren();
    };
  }, [active, videoId, attempt, touchLike]);

  // Poll time / buffered fraction while playback is running.
  useEffect(() => {
    if (!active || !ready || (playerState !== STATE_PLAYING && playerState !== STATE_BUFFERING)) return;
    const intervalId = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      const nextDuration = player.getDuration();
      const nextTime = player.getCurrentTime();
      setCurrent(nextTime);
      setDuration(nextDuration);
      setBuffered(player.getVideoLoadedFraction?.() ?? 0);

      // Salva o progresso real a cada ~5s enquanto o vídeo está rodando.
      const now = Date.now();
      const meta = progressMetaRef.current;
      if (meta && nextDuration > 0 && now - lastProgressSaveRef.current >= 5000) {
        lastProgressSaveRef.current = now;
        saveWatchProgress(meta, nextTime / nextDuration);
      }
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

  function isControlTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    const controls = target.closest('[data-player-controls]');
    return controls !== null && wrapperRef.current?.contains(controls) === true;
  }

  function startPlayback() {
    if (active) return;
    setReady(false);
    setFailed(false);
    setErrorCode(null);
    setPlayerState(null);
    setCurrent(0);
    setDuration(0);
    setBuffered(0);
    setControlsPinned(true);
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
    setControlsPinned(true);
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
        wakeControls();
        if (!event.repeat) togglePlay();
        return;
      }
      if (key === 'k' || key === 'K') {
        event.preventDefault();
        wakeControls();
        if (!event.repeat) togglePlay();
        return;
      }
      if (key === 'ArrowLeft') {
        event.preventDefault();
        wakeControls();
        seekBy(-10);
        return;
      }
      if (key === 'ArrowRight') {
        event.preventDefault();
        wakeControls();
        seekBy(10);
        return;
      }
      if (key === 'm' || key === 'M') {
        event.preventDefault();
        wakeControls();
        if (!event.repeat) toggleMute();
        return;
      }
      if (key === 'f' || key === 'F') {
        event.preventDefault();
        wakeControls();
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
    backgroundImage: `linear-gradient(to right, #3e90ff 0%, #3e90ff ${progressPct}%, rgba(255,255,255,0.34) ${progressPct}%, rgba(255,255,255,0.34) ${bufferedPct}%, rgba(255,255,255,0.16) ${bufferedPct}%, rgba(255,255,255,0.16) 100%)`,
    backgroundClip: 'content-box',
    WebkitBackgroundClip: 'content-box',
  };
  const volumeStyle = {
    background: `linear-gradient(to right, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.92) ${audibleVolume}%, rgba(255,255,255,0.2) ${audibleVolume}%, rgba(255,255,255,0.2) 100%)`,
  };

  return (
    <div
      ref={wrapperRef}
      role="region"
      aria-label={title}
      tabIndex={isEmbed ? -1 : 0}
      onPointerMove={wakeControls}
      onPointerDown={wakeControls}
      onFocus={(event) => {
        // Only keyboard (focus-visible) focus pins the controls open; a mouse click on a button
        // should still let them auto-hide once playback continues.
        setControlFocused(isControlTarget(event.target) && hasFocusVisible(event.target));
      }}
      onBlur={(event) => {
        if (!isControlTarget(event.relatedTarget)) setControlFocused(false);
      }}
      className={cn(
        'group/player relative isolate w-full select-none overflow-hidden bg-black text-on-media focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60',
        isImmersive
          ? 'h-dvh w-full'
          : cn(
              'aspect-video rounded-xl border border-white/10 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.85)]',
              isFullscreen && 'aspect-auto h-dvh w-full rounded-none border-0',
            ),
        className,
      )}
    >
      <div className="absolute inset-0 overflow-hidden bg-black">
        <div
          ref={frameRef}
          className="absolute inset-0 h-full w-full [&>iframe]:absolute [&>iframe]:inset-0 [&>iframe]:h-full [&>iframe]:w-full [&>iframe]:border-0"
        />

        {showPoster ? (
          <>
            <button
              type="button"
              onClick={startPlayback}
              aria-label={`Reproduzir ${title} aqui no site`}
              className="group/poster absolute inset-0 z-10 block h-full w-full cursor-pointer overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={videoId}
                src={`https://i.ytimg.com/vi/${videoId}/hq720.jpg`}
                alt=""
                loading="lazy"
                decoding="async"
                onError={(event) => {
                  const img = event.currentTarget;
                  const step = img.dataset.fallback ?? '0';
                  if (step === '0') {
                    img.dataset.fallback = '1';
                    img.src = `https://i.ytimg.com/vi/${videoId}/sddefault.jpg`;
                  } else if (step === '1') {
                    img.dataset.fallback = '2';
                    img.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
                  } else if (step === '2') {
                    img.dataset.fallback = '3';
                    img.src = `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;
                  } else {
                    img.style.visibility = 'hidden';
                  }
                }}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out motion-reduce:transition-none motion-safe:group-hover/poster:scale-[1.04]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/55 transition-colors duration-300 ease-out group-hover/poster:via-black/0 motion-reduce:transition-none"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <span className="inline-flex size-16 items-center justify-center rounded-full bg-white text-media shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9)] ring-1 ring-white/50 transition-transform duration-300 ease-out motion-reduce:transition-none motion-safe:group-hover/poster:scale-110 motion-safe:group-active/poster:scale-95 sm:size-20">
                  <Play className="ml-1 size-7 sm:size-9" fill="currentColor" />
                </span>
              </span>
            </button>
            <a
              href={openUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Abrir ${title} no YouTube`}
              className={cn(posterPill, 'absolute right-3 top-3 z-20 sm:right-4 sm:top-4')}
            >
              <span className="hidden sm:inline">Abrir no YouTube</span>
              <span className="sm:hidden">YouTube</span>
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

        {showControls ? (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={togglePlay}
            onDoubleClick={canFullscreen ? toggleFullscreen : undefined}
            className="absolute inset-0 z-[2] cursor-pointer bg-transparent focus:outline-none"
          />
        ) : null}

        {!touchLike && active && ready && !failed && buffering ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center bg-black/25"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-black/70 px-4 py-2 font-label text-label-md text-white shadow-lg backdrop-blur-sm">
              <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" />
              Carregando…
            </span>
          </div>
        ) : null}

        {!touchLike && active && ready && !failed && !playing && !buffering ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[3] flex items-center justify-center"
          >
            <span className="inline-flex size-16 items-center justify-center rounded-full bg-black/55 text-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.8)] ring-1 ring-white/30 sm:size-20">
              {ended ? (
                <RotateCcw className="size-7 sm:size-8" />
              ) : (
                <Play className="ml-1 size-7 sm:size-9" fill="currentColor" />
              )}
            </span>
          </span>
        ) : null}

        {showControls ? (
          <div
            data-player-controls
            className={cn(
              'absolute inset-x-0 bottom-0 z-[5] transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none',
              controlsVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0',
            )}
          >
            <div
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/70 to-transparent',
                immersiveChrome ? 'h-48 sm:h-56' : 'h-36 sm:h-40',
              )}
            />
            <div
              className={cn(
                'relative',
                immersiveChrome
                  ? 'px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-20 sm:px-6 sm:pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pt-24'
                  : 'px-2.5 pb-2.5 pt-14 sm:px-4 sm:pb-3.5 sm:pt-16',
              )}
            >
              <div className="flex flex-col gap-1.5 rounded-2xl border border-white/10 bg-black/55 px-2.5 py-2 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.85)] sm:gap-2.5 sm:px-4 sm:py-3">
                <div className="flex items-center gap-2 sm:gap-3">
                  <span
                    aria-hidden="true"
                    className="w-9 shrink-0 text-right font-label text-[11px] leading-none tabular-nums text-white/90 sm:w-12 sm:text-label-md"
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
                      'h-5 min-w-0 flex-1 cursor-pointer rounded-full bg-clip-content py-[7px] outline-none disabled:cursor-default disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-white/70',
                      rangeThumb,
                    )}
                  />
                  <span
                    aria-hidden="true"
                    className="w-9 shrink-0 text-left font-label text-[11px] leading-none tabular-nums text-white/65 sm:w-12 sm:text-label-md"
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
                      <RotateCcw className="size-[18px] sm:size-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={playing ? 'Pausar' : ended ? 'Reproduzir novamente' : 'Reproduzir'}
                      title={playing ? 'Pausar (Espaço)' : 'Reproduzir (Espaço)'}
                      disabled={disabled}
                      onClick={togglePlay}
                      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-media shadow-[0_6px_18px_-4px_rgba(0,0,0,0.7)] transition-[transform,background-color] duration-state-change ease-state-change hover:bg-white/95 motion-safe:hover:scale-105 motion-safe:active:scale-95 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:size-11"
                    >
                      {playing || buffering ? (
                        <Pause className="size-[18px] sm:size-5" fill="currentColor" aria-hidden="true" />
                      ) : ended ? (
                        <RotateCcw className="size-[18px] sm:size-5" aria-hidden="true" />
                      ) : (
                        <Play className="ml-0.5 size-[18px] sm:size-5" fill="currentColor" aria-hidden="true" />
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
                      <RotateCw className="size-[18px] sm:size-5" aria-hidden="true" />
                    </button>

                    <span className="mx-0.5 hidden h-5 w-px bg-white/15 sm:block" aria-hidden="true" />

                    <button
                      type="button"
                      aria-label={muted || volume === 0 ? 'Ativar som' : 'Desativar som'}
                      aria-pressed={muted || volume === 0}
                      title="Som (M)"
                      disabled={disabled}
                      onClick={toggleMute}
                      className={iconButton}
                    >
                      <VolumeIcon className="size-[18px] sm:size-5" aria-hidden="true" />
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
                        'ml-0.5 hidden h-1 w-16 min-w-0 cursor-pointer rounded-full outline-none disabled:cursor-default disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-white/70 sm:block lg:w-20',
                        rangeThumb,
                      )}
                    />
                  </div>

                  <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                    <a
                      href={openUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Abrir ${title} no YouTube`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 font-label text-label-md text-white transition-colors duration-state-change ease-state-change hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:min-h-10 sm:px-3.5"
                    >
                      <span className="sm:hidden">YouTube</span>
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
                          <Minimize className="size-[18px] sm:size-5" aria-hidden="true" />
                        ) : (
                          <Maximize className="size-[18px] sm:size-5" aria-hidden="true" />
                        )}
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {failed ? (
          <div
            role="alert"
            className="absolute inset-0 z-30 flex items-center justify-center overflow-y-auto bg-media px-4 py-8"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              aria-hidden="true"
              src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-20"
              onError={(event) => {
                event.currentTarget.style.display = 'none';
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-media/70 via-media/90 to-media"
            />
            <div className="relative flex max-w-md flex-col items-center gap-4 text-center">
              <span
                aria-hidden="true"
                className="inline-flex size-14 items-center justify-center rounded-full border border-white/15 bg-white/10 text-on-media shadow-[0_12px_30px_-12px_rgba(0,0,0,0.8)]"
              >
                <TriangleAlert className="size-6" />
              </span>
              <div className="flex flex-col gap-1.5">
                <p className="font-title text-title-lg text-on-media">
                  Não foi possível reproduzir este vídeo aqui.
                </p>
                <p className="font-body text-body-md text-pretty text-on-media-variant">
                  {describePlaybackError(errorCode)}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <a
                  href={openUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-5 font-label text-label-lg text-media shadow-[0_14px_36px_-14px_rgba(0,0,0,0.9)] transition-colors duration-state-change ease-state-change hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  Abrir no YouTube
                  <ExternalLink className="size-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={retry}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 font-label text-label-md text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Tentar novamente
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
