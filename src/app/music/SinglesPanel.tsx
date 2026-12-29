import { getEraAccent } from '@/lib/catalog';
import { formatDatePt } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Single } from '@/lib/discography';
import SongActions, { KindBadge } from './SongActions';
import styles from './music.module.css';

function getInitial(title: string): string {
  const cleaned = title.replace(/^[^\p{L}\p{N}]+/u, '');
  return Array.from(cleaned)[0]?.toUpperCase() ?? '♪';
}

export default function SinglesPanel({ singles }: { singles: Single[] }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="font-label text-label-md text-on-surface-variant tabular-nums">
        {singles.length} lançamentos entre singles, participações e trilhas — do mais antigo ao mais recente.
      </p>
      <ol aria-label="Singles, participações e trilhas sonoras" className="grid gap-3 md:grid-cols-2">
        {singles.map((single, index) => {
          const accent = getEraAccent(single.eraId);
          return (
            <li key={`${single.releaseDate}-${single.title}`} className="h-full">
              <article
                className={cn(
                  styles.cardEnter,
                  'group relative flex h-full gap-3.5 rounded-2xl border border-outline-variant/25 bg-surface-container/80 p-3.5 transition-[background-color,border-color,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-outline/35 hover:bg-surface-container-high motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-[var(--lift-shadow)] sm:gap-4 sm:p-4',
                )}
                style={{ animationDelay: `${Math.min(index, 10) * 35}ms` }}
              >
                <span
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center rounded-xl border font-display text-2xl leading-none sm:size-14 sm:text-[28px]"
                  style={{
                    borderColor: `color-mix(in srgb, ${accent} 38%, transparent)`,
                    backgroundColor: `color-mix(in srgb, ${accent} 13%, transparent)`,
                    color: `color-mix(in srgb, ${accent} 55%, var(--on-surface))`,
                  }}
                >
                  {getInitial(single.title)}
                </span>

                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <time
                      dateTime={single.releaseDate}
                      className="font-label text-label-md text-on-surface-variant tabular-nums"
                    >
                      {formatDatePt(single.releaseDate)}
                    </time>
                    <KindBadge kind={single.kind} />
                    {single.duration ? (
                      <span className="ml-auto font-label text-label-md text-on-surface-variant tabular-nums">
                        {single.duration}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex min-w-0 flex-col gap-0.5">
                    <h3 className="break-words font-title text-title-lg text-on-surface">
                      {single.title}
                    </h3>
                    {single.credit ? (
                      <p className="font-label text-label-md text-on-surface-variant">{single.credit}</p>
                    ) : null}
                  </div>

                  <div className="mt-auto pt-1.5">
                    <SongActions item={single} />
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
