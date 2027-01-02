'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';

type SetEraAccent = (accent: string | null) => void;

const EraAccentContext = createContext<SetEraAccent | null>(null);

/**
 * Pinta o fundo da página com a cor do item selecionado (álbum, clipe, era, turnê...).
 * Passe `undefined` para não mexer no fundo; `null` devolve o fundo neutro (cinza escuro).
 * A transição de cor fica no `.era-surface` (globals.css).
 */
export function useEraAccent(accent: string | null | undefined) {
  const setAccent = useContext(EraAccentContext);
  useEffect(() => {
    if (!setAccent || accent === undefined) return;
    setAccent(accent);
    return () => setAccent(null);
  }, [accent, setAccent]);
}

/**
 * Raiz visual do app (`data-era-surface`). Sem `accent` (e sem seleção dinâmica) o fundo
 * fica no cinza escuro padrão; quando há cor, o fundo inteiro (header incluso) assume o tom.
 */
export default function EraSurface({
  accent,
  className,
  children,
}: {
  accent?: string;
  className?: string;
  children: ReactNode;
}) {
  const [dynamicAccent, setDynamicAccent] = useState<string | null>(null);
  const activeAccent = dynamicAccent ?? accent ?? null;

  return (
    <EraAccentContext.Provider value={setDynamicAccent}>
      <div
        data-era-surface=""
        data-era-active={activeAccent ? '' : undefined}
        style={activeAccent ? ({ '--era-accent': activeAccent } as CSSProperties) : undefined}
        className={cn('era-surface', className)}
      >
        {children}
      </div>
    </EraAccentContext.Provider>
  );
}
