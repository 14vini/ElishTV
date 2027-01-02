import type { Film } from '@/lib/catalog';
import ContentRow from './ContentRow';
import MediaCard from './MediaCard';

/**
 * Top 10 no estilo Netflix: número grande vazado ao lado da capa 16:9,
 * com selos de qualidade (4K/Dolby) e era/ano/duração nos metadados.
 */
export default function TopTenRow({ films }: { films: Film[] }) {
  return (
    <ContentRow
      title="Top 10 no Eilish TV+"
      itemClassName="w-[88vw] shrink-0 snap-start sm:w-[400px] lg:w-[450px]"
    >
      {films.map((film, index) => (
        <MediaCard key={film.slug} film={film} rank={index + 1} showBadges />
      ))}
    </ContentRow>
  );
}
