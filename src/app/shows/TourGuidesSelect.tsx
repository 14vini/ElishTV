'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';

export interface TourGuideOption {
  slug: string;
  title: string;
  years: string;
}

export default function TourGuidesSelect({ tours }: { tours: TourGuideOption[] }) {
  const router = useRouter();
  const [value, setValue] = useState('');

  return (
    <div className="relative w-full sm:w-auto sm:min-w-[280px]">
      <label htmlFor="tour-guide-select" className="sr-only">
        Guias das turnês
      </label>
      <select
        id="tour-guide-select"
        value={value}
        onChange={(event) => {
          const slug = event.currentTarget.value;
          if (!slug) return;
          setValue(slug);
          router.push(`/tours/${slug}`);
        }}
        className="min-h-11 w-full appearance-none rounded-full border border-outline-variant/25 bg-surface-container-low pr-10 pl-4 font-label text-label-md text-on-surface transition-[border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-outline/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:w-auto"
      >
        <option value="" disabled>
          Guias das turnês…
        </option>
        {tours.map((tour) => (
          <option key={tour.slug} value={tour.slug}>
            {tour.title} · {tour.years}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-on-surface-variant"
        aria-hidden="true"
      />
    </div>
  );
}
