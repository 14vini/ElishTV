'use client';

import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import Input from './Input';

export default function SearchField({
  initialQuery,
  category,
}: {
  initialQuery: string;
  category?: string;
}) {
  const router = useRouter();

  return (
    <div className="relative w-full">
      <Input
        type="search"
        value={initialQuery}
        placeholder="Search titles, eras, concerts..."
        aria-label="Search the archive"
        onChange={(event) => {
          const params = new URLSearchParams();
          if (event.target.value.trim()) params.set('q', event.target.value.trim());
          if (category) params.set('category', category);
          const qs = params.toString();
          router.replace(qs ? `/search?${qs}` : '/search', { scroll: false });
        }}
      />
      <Search
        className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant"
        aria-hidden="true"
      />
    </div>
  );
}
