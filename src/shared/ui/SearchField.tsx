'use client';

import { useEffect, useState } from 'react';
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
  const [value, setValue] = useState(initialQuery);

  useEffect(() => {
    setValue(initialQuery);
  }, [initialQuery]);

  function navigate(query: string) {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category) params.set('category', category);
    const qs = params.toString();
    router.replace(qs ? `/search?${qs}` : '/search', { scroll: false });
  }

  return (
    <form
      role="search"
      className="relative flex w-full items-center"
      onSubmit={(event) => {
        event.preventDefault();
        navigate(value);
      }}
    >
      <Input
        type="search"
        value={value}
        placeholder="Films, Music Videos, Tours, and Eras"
        aria-label="Search Billie Eilish archive"
        onChange={(event) => {
          setValue(event.target.value);
          navigate(event.target.value);
        }}
      />
      <button
        type="submit"
        aria-label="Submit search"
        className="absolute right-3 inline-flex size-9 items-center justify-center rounded-full text-on-surface-variant transition-colors duration-state-change hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Search className="size-5" aria-hidden="true" />
      </button>
    </form>
  );
}
