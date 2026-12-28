'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  TriangleAlert,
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
  isMuted(): boolean;
  mute(): void;
  unMute(): void;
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
        onError?: () => void;
      };
    },
  ) => YTPlayer;
}

interface YTWindow extends Window {
  YT?: YTNamespace;
  onYouTubeIframeAPIReady?: () => void;
}

const API_SRC = 'https://www.youtube.com/iframe_api';
const STATE_ENDED = 0;
const STATE_PLAYING = 1;

let apiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeApi(): Promise<YTNamespace> {
  const w = window as YTWindow;
  if (w.YT?.Player) return Promise.resolve(w.YT);

  if (!apiPromise) {
    apiPromise = new Promise<YTNamespace>((resolve, reject) => {
      const previous = w.onYouTubeIframeAPIReady;
      w.onYouTubeIframeAPIReady = () => {
        previous?.();
        if (w.YT) resolve(w.YT);
        else reject(new Error('YouTube API unavailable'));
      };
      if (!document.querySelector(`script[src="${API_SRC}"]`)) {
        const script = document.createElement('script');
        script.src = API_SRC;
        script.async = true;
        script.onerror = () => {
          apiPromise = null;
          reject(new Error('YouTube API failed to load'));
        };
        document.head.appendChild(script);
      }
    });
  }

  return apiPromise;
}

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = String(safe % 60).padStart(2, '0');
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`;
  return `${minutes}:${seconds}`;
}

const iconButton =
  'inline-flex size-10 items-center justify-center rounded-full text-on-media transition-colors duration-state-change hover:bg-white/10 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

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
  const wrapperRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    let cancelled = false;
    const mount = document.createElement('div');
    frame.appendChild(mount);

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        playerRef.current = new YT.Player(mount, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            controls: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (cancelled || !playerRef.current) return;
              setReady(true);
              setMuted(playerRef.current.isMuted());
              setDuration(playerRef.current.getDuration());
            },
            onStateChange: (event) => {
              if (cancelled) return;
              setPlaying(event.data === STATE_PLAYING);
              if (event.data === STATE_ENDED) setCurrent(playerRef.current?.getDuration() ?? 0);
              if (playerRef.current) setDuration(playerRef.current.getDuration());
            },
            onError: () => {
              if (!cancelled) {
                setPlaying(false);
                setFailed(true);
              }
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      playerRef.current?.destroy();
      playerRef.current = null;
      frame.replaceChildren();
    };
  }, [videoId]);

  useEffect(() => {
    if (!playing) return;
    const intervalId = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      setCurrent(player.getCurrentTime());
      setDuration(player.getDuration());
    }, 500);
    return () => window.clearInterval(intervalId);
  }, [playing]);

  useEffect(() => {
    setCanFullscreen(document.fullscreenEnabled === true);
    const onChange = () => setIsFullscreen(document.fullscreenElement === wrapperRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  function togglePlay() {
    const player = playerRef.current;
    if (!player) return;
    if (playing) player.pauseVideo();
    else player.playVideo();
  }

  function seekTo(seconds: number) {
    const player = playerRef.current;
    if (!player) return;
    const limit = duration > 0 ? duration : Number.MAX_SAFE_INTEGER;
    const target = Math.min(limit, Math.max(0, seconds));
    player.seekTo(target, true);
    setCurrent(target);
  }

  function toggleMute() {
    const player = playerRef.current;
    if (!player) return;
    if (player.isMuted()) player.unMute();
    else player.mute();
    setMuted(player.isMuted());
  }

  function toggleFullscreen() {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
      return;
    }
    void wrapper.requestFullscreen().catch(() => undefined);
  }

  const isEmbed = variant === 'embed';
  const showLoading = !ready && !failed;

  return (
    <div
      ref={wrapperRef}
      role="region"
      aria-label={title}
      className={cn(
        'flex flex-col bg-media text-on-media',
        isEmbed
          ? 'h-dvh w-full'
          : 'w-full overflow-hidden rounded-lg border border-outline-variant/25',
        className,
      )}
    >
      <div className={cn('relative w-full bg-black', isEmbed ? 'min-h-0 flex-1' : 'aspect-video')}>
        <div ref={frameRef} className="absolute inset-0" />

        {showLoading ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="font-label text-label-md text-on-media-variant">Carregando player…</span>
          </div>
        ) : null}

        {failed ? (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-media p-6 text-center">
            <TriangleAlert className="size-6 text-on-media-variant" aria-hidden="true" />
            <p className="font-body text-body-md text-on-media-variant">
              Não foi possível reproduzir este vídeo aqui.
            </p>
            <a
              href={openUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-inverse-surface px-5 font-label text-label-lg text-inverse-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Abrir no YouTube
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          </div>
        ) : null}
      </div>

      {!failed ? (
      <div className="flex flex-col gap-2 bg-media px-3 py-2 sm:px-4">
        <div className="flex items-center gap-3">
          <span className="font-label text-label-md tabular-nums text-on-media-variant">
            {formatTime(current)}
          </span>
          <input
            type="range"
            min={0}
            max={duration > 0 ? Math.floor(duration) : 0}
            step={1}
            value={Math.min(Math.floor(current), Math.floor(duration))}
            aria-label="Progresso do vídeo"
            aria-valuemin={0}
            aria-valuemax={Math.floor(duration)}
            aria-valuenow={Math.floor(current)}
            disabled={!ready || duration <= 0}
            onChange={(event) => seekTo(Number(event.currentTarget.value))}
            className="h-1.5 min-w-0 flex-1 cursor-pointer accent-accent disabled:cursor-default disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
          <span className="font-label text-label-md tabular-nums text-on-media-variant">
            {formatTime(duration)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Voltar 10 segundos"
              disabled={!ready}
              onClick={() => seekTo(current - 10)}
              className={iconButton}
            >
              <RotateCcw className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={playing ? 'Pausar' : 'Reproduzir'}
              disabled={!ready}
              onClick={togglePlay}
              className="inline-flex size-10 items-center justify-center rounded-full bg-inverse-surface text-inverse-on-surface transition-transform duration-state-change ease-state-change hover:scale-[1.04] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {playing ? (
                <Pause className="size-5" fill="currentColor" aria-hidden="true" />
              ) : (
                <Play className="size-5" fill="currentColor" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              aria-label="Avançar 10 segundos"
              disabled={!ready}
              onClick={() => seekTo(current + 10)}
              className={iconButton}
            >
              <RotateCw className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={muted ? 'Ativar som' : 'Desativar som'}
              aria-pressed={muted}
              disabled={!ready}
              onClick={toggleMute}
              className={iconButton}
            >
              {muted ? (
                <VolumeX className="size-5" aria-hidden="true" />
              ) : (
                <Volume2 className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-1">
            <a
              href={openUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir no YouTube"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 px-3 font-label text-label-md text-on-media transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span className="hidden sm:inline" aria-hidden="true">Abrir no YouTube</span>
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
            {canFullscreen ? (
              <button
                type="button"
                aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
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
      </div>
      ) : null}
    </div>
  );
}
