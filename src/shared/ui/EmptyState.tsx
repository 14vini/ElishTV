import { SearchX } from 'lucide-react';
import Panel from './Panel';

export default function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <Panel className="flex flex-col items-center gap-gutter-sm py-gutter-xl text-center">
      <SearchX className="size-7 text-on-surface-variant" strokeWidth={1.5} aria-hidden="true" />
      <p className="font-title text-title-md text-on-surface">{title}</p>
      {description ? (
        <p className="font-body text-body-md text-on-surface-variant">{description}</p>
      ) : null}
    </Panel>
  );
}
