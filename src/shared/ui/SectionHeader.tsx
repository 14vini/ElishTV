export default function SectionHeader({
  title,
  aside,
}: {
  title: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-gutter-md">
      <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
      {aside ? <div className="font-label text-label-md text-on-surface-variant">{aside}</div> : null}
    </div>
  );
}
