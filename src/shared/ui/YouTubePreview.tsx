'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { cn } from '@/lib/utils';
import { isTouchLikeDevice } from '@/lib/device';

export type PreviewStatus = 'idle' | 'loading' | 'playing' | 'muted' | 'blocked' | 'error';

export interface YouTubePreviewHandle {
  enableSound: () => void;
}

interface YTPreviewPlayer {
  playVideo(): void;
  pauseVideo?(): void;
  mute(): void;
  unMute(): void;
  setVolume?(volume: number): void;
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
let audioUnlockedByGesture = false;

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
 * Prévia em vídeo estilo Netflix com som (sem controles e sem a marca do YouTube):
 * - tenta autoplay com áudio; se o navegador bloquear, o componente pai mostra um
 *   botão "Ativar som" que chama enableSound() dentro de um gesto do usuário;
 * - o iframe é ampliado/recortado dentro do frame para esconder a marca do YouTube;
 * - se o player falhar, a capa/imagem por baixo continua visível.
 */
const YouTubePreview = forwardRef<
  YouTubePreviewHandle,
  {
    videoId: string;
    title: string;
    active: boolean;
    className?: string;
    respectReducedMotion?: boolean;
    muted?: boolean;
    onStatusChange?: (status: PreviewStatus) => void;
  }
>(function YouTubePreview(
  {
    videoId,
    title,
    active,
    className,
    respectReducedMotion = false,
    muted = false,
    onStatusChange,
  },
  ref,
) {
  const frameRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPreviewPlayer | null>(null);
  const playingRef = useRef(false);
  const soundOnRef = useRef(false);
  const blockedTimerRef = useRef<number | null>(null);
  const onStatusRef = useRef(onStatusChange);
  const [playing, setPlaying] = useState(false);

  onStatusRef.current = onStatusChange;

  function report(status: PreviewStatus) {
    onStatusRef.current?.(status);
  }

  useEffect(() => {
    function unlock() {
      audioUnlockedByGesture = true;
    }
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
    window.addEventListener('touchstart', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
  }, []);

  useImperativeHandle(ref, () => ({
    enableSound() {
      audioUnlockedByGesture = true;
      soundOnRef.current = true;
      const player = playerRef.current;
      if (!player) return;
      try {
        player.unMute();
        player.setVolume?.(100);
        player.playVideo();
        if (playingRef.current) report('playing');
      } catch {
        // Se o player ainda não estiver pronto, o efeito tenta novamente no onReady.
      }
    },
  }));

  useEffect(() => {
    if (!active) {
      setPlaying(false);
      playingRef.current = false;
      report('idle');
      return;
    }
    if (respectReducedMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      report('idle');
      return;
    }
    const frame = frameRef.current;
    if (!frame) return;

    let cancelled = false;
    const mount = document.createElement('div');
    mount.style.width = '100%';
    mount.style.height = '100%';
    frame.replaceChildren(mount);
    report('loading');

    const clearBlockedTimer = () => {
      if (blockedTimerRef.current !== null) {
        window.clearTimeout(blockedTimerRef.current);
        blockedTimerRef.current = null;
      }
    };

    const touchLike = isTouchLikeDevice();
    const wantsSound = !muted;
    // No toque (iOS Safari/WebKit) o autoplay só funciona mudo; o som vem no gesto do usuário.
    const startMuted = touchLike || wantsSound === false;
    soundOnRef.current = !wantsSound;

    loadPreviewApi()
      .then((YT) => {
        if (cancelled) return;
        playerRef.current = new YT.Player(mount, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 1,
            mute: startMuted ? 1 : 0,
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
                if (startMuted) {
                  event.target.mute();
                } else if (wantsSound) {
                  soundOnRef.current = true;
                  event.target.unMute();
                  event.target.setVolume?.(100);
                }
                event.target.playVideo();
              } catch {
                // tratado abaixo pelo timer de bloqueio
              }
              clearBlockedTimer();
              if (wantsSound && !touchLike) {
                blockedTimerRef.current = window.setTimeout(() => {
                  if (cancelled || playingRef.current) return;
                  report('blocked');
                }, 1500);
              } else if (touchLike) {
                // Mesmo mudo, se o autoplay não começar, oferece o fallback de toque.
                blockedTimerRef.current = window.setTimeout(() => {
                  if (cancelled || playingRef.current) return;
                  report('blocked');
                }, 2200);
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === 1) {
                playingRef.current = true;
                setPlaying(true);
                clearBlockedTimer();
                if (!wantsSound || soundOnRef.current) report('playing');
                else report('muted');
              }
            },
            onError: () => {
              if (cancelled) return;
              playingRef.current = false;
              setPlaying(false);
              clearBlockedTimer();
              report('error');
            },
          },
        });
      })
      .catch(() => {
        if (cancelled) return;
        playingRef.current = false;
        setPlaying(false);
        report('error');
      });

    return () => {
      cancelled = true;
      clearBlockedTimer();
      playingRef.current = false;
      setPlaying(false);
      try {
        playerRef.current?.destroy();
      } catch {
        // iframe já removido
      }
      playerRef.current = null;
      frame.replaceChildren();
    };
  }, [active, videoId, muted, respectReducedMotion]);

  return (
    <div
      ref={frameRef}
      aria-label={`Prévia em vídeo: ${title}`}
      role="img"
      className={cn(
        // O iframe é ampliado em 22% e recortado pelo container para esconder a marca/título do YouTube.
        'pointer-events-none absolute inset-0 z-[2] overflow-hidden transition-opacity duration-500 ease-out [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:h-full [&_iframe]:w-full [&_iframe]:scale-[1.22]',
        playing ? 'opacity-100' : 'opacity-0',
        className,
      )}
    />
  );
});

export default YouTubePreview;
