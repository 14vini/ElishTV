import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import YouTubePlayer from '@/shared/ui/YouTubePlayer';

const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export const metadata: Metadata = {
  title: 'Player — Eilish TV+',
  robots: { index: false },
};

export default async function EmbedPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!VIDEO_ID_PATTERN.test(id)) notFound();

  return (
    <main
      className="h-dvh min-h-dvh w-full overflow-hidden bg-black"
      style={{ backgroundColor: '#000' }}
    >
      <YouTubePlayer videoId={id} variant="embed" />
    </main>
  );
}
