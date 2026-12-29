'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface YTPreviewPlayer {
  playVideo(): void;
  mute(): void;
  destroy(): void;
  getPlayerState?(): number;
}

interface YTPreviewNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      width: string;
      height: string;
      playerVars: Record<string, string | number>;
      events: {
        onReady?: (event: { target: YTPreviewPlayer }) => void;
        onStateChange?: (event: { data: number }) => void;
        onError?: () => void;
      };
    },
  ) => YTPreviewPlayer;
}

interface YTPreviewWindow extends Window {
  YT?: YTPreviewNamespace;
  onYouTubeIframeAPIReady?: () => void;
}

const API_SRC = 'https://www.youtube.com/iframe_api';
let previewApiPromise: Promise<YTPreviewNamespace> | null = null;

function loadPreviewApi(): Promise<YTPreviewNamespace> {
  const w = window as YTPreviewWindow;
  if (w.YT?.Player) return Promise.resolve(w.YT);
  if (!previewApiPromise) {
    previewApiPromise = new Promise<YTPreviewNamespace>((resolve, reject) => {
      const previous = w.onYouTubeIframeAPIReady;
      const timeoutId = window.setTimeout(() => {
        previewApiPromise = null;
        reject(new Error('YouTube preview API timeout'));
      }, 12_000);
      w.onYouTubeIframeAPIReady = () => {
        previous?.();
        window.clearTimeout(timeoutId);
        if (w.YT?.Player) resolve(w.YT);
        else {
          previewApiPromise = null;
          reject(new Error('YouTube preview API unavailable'));
        }
      };
      if (!document.querySelector(`script[src="${API_SRC}"]`)) {
        const script = document.createElement('script');
        script.src = API_SRC;
        script.async = true;
        script.onerror = () => {
          window.clearTimeout(timeoutId);
          previewApiPromise = null;
          reject(new Error('YouTube preview API failed'));
        };
        document.head.appendChild(script);
      }
    });
  }
  return previewApiPromise;
}

/**
 * Prévia em vídeo estilo Netflix: iframe do YouTube mudo, em loop, autoplay e sem controles.
 * Só aparece quando o player confirma o estado PLAYING; se falhar (ex.: embed bloqueado),
 * fica invisível e a capa/imagem por baixo continua visível.
 */
export default function YouTubePreview({
  videoId,
  title,
  active,
  className,
  respectReducedMotion = false,
}: {
  videoId: string;
  title: string;
  active: boolean;
  className?: string;
  respectReducedMotion?: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPreviewPlayer | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!active) {
      setPlaying(false);
      return;
    }
    if (respectReducedMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      return;
    }
    const frame = frameRef.current;
    if (!frame) return;

    let cancelled = false;
    const mount = document.createElement('div');
    mount.style.width = '100%';
    mount.style.height = '100%';
    frame.replaceChildren(mount);

    loadPreviewApi()
      .then((YT) => {
        if (cancelled) return;
        playerRef.current = new YT.Player(mount, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            loop: 1,
            playlist: videoId,
            playsinline: 1,
            modestbranding: 1,
            rel: 0,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              try {
                event.target.mute();
                event.target.playVideo();
              } catch {
                // Autoplay bloqueado: a imagem de capa permanece.
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === 1) setPlaying(true);
            },
            onError: () => {
              if (!cancelled) setPlaying(false);
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) setPlaying(false);
      });

    return () => {
      cancelled = true;
      setPlaying(false);
      try {
        playerRef.current?.destroy();
      } catch {
        // iframe já removido
      }
      playerRef.current = null;
      frame.replaceChildren();
    };
  }, [active, videoId, respectReducedMotion]);

  return (
    <div
      ref={frameRef}
      aria-label={`Prévia em vídeo: ${title}`}
      role="img"
      className={cn(
        'pointer-events-none absolute inset-0 z-[2] overflow-hidden transition-opacity duration-500 ease-out [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:h-full [&_iframe]:w-full',
        playing ? 'opacity-100' : 'opacity-0',
        className,
      )}
    />
  );
}
