import { cn, hexToRgba } from '@/lib/utils';

export type EraDitherVariant = 'ambient' | 'overlay' | 'card';

export interface EraDitherGradientProps {
  accent: string;
  variant?: EraDitherVariant;
  className?: string;
}

/**
 * Ordered-dither dot texture built from a fractal-noise SVG.
 * Monochrome so the accent base gradient stays the only source of color.
 */
const NOISE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`;

const NOISE_DATA_URI = `url("data:image/svg+xml,${encodeURIComponent(NOISE_SVG)}")`;

function getBaseGradient(accent: string, variant: EraDitherVariant): string {
  if (variant === 'overlay') {
    return `linear-gradient(135deg, ${hexToRgba(accent, 0.88)} 0%, ${hexToRgba(accent, 0.45)} 42%, ${hexToRgba(accent, 0.12)} 78%, transparent 100%)`;
  }
  if (variant === 'card') {
    return `linear-gradient(145deg, ${hexToRgba(accent, 0.75)} 0%, ${hexToRgba(accent, 0.30)} 50%, transparent 100%)`;
  }
  return `linear-gradient(160deg, ${hexToRgba(accent, 0.20)} 0%, ${hexToRgba(accent, 0.07)} 42%, transparent 72%)`;
}

export default function EraDitherGradient({
  accent,
  variant = 'ambient',
  className,
}: EraDitherGradientProps) {
  const backgroundImage = [
    `radial-gradient(${hexToRgba(accent, 0.55)} 0.6px, transparent 0.7px)`,
    `radial-gradient(${hexToRgba('#ffffff', 0.28)} 0.5px, transparent 0.6px)`,
    `radial-gradient(${hexToRgba(accent, 0.35)} 0.9px, transparent 1px)`,
    getBaseGradient(accent, variant),
  ].join(', ');

  const backgroundSize = ['3px 3px', '4px 4px', '6px 6px', '100% 100%'].join(', ');
  const backgroundPosition = ['0 0', '2px 2px', '1px 3px', '0 0'].join(', ');
  const backgroundRepeat = ['repeat', 'repeat', 'repeat', 'no-repeat'].join(', ');

  const noiseOpacity = variant === 'ambient' ? 0.12 : variant === 'overlay' ? 0.18 : 0.15;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 isolate',
        className,
      )}
      style={{
        backgroundImage,
        backgroundSize,
        backgroundPosition,
        backgroundRepeat,
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: NOISE_DATA_URI,
          backgroundRepeat: 'repeat',
          backgroundSize: '160px 160px',
          opacity: noiseOpacity,
          mixBlendMode: 'overlay',
        }}
      />
    </div>
  );
}
