// Server-only: this module uses node:fs and node:path. Do not import it from Client Components.
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

export type FanVideoStatus = 'pending' | 'approved' | 'rejected';

export type FanVideo = {
  id: string;
  title: string;
  url: string;
  youtubeId?: string;
  creator: string;
  note?: string;
  submittedAt: string;
  status: FanVideoStatus;
};

export type FanVideoInput = {
  title: string;
  url: string;
  creator: string;
  note?: string;
};

export type FanValidation = { ok: true; value: FanVideoInput } | { ok: false; error: string };

const DATA_FILE = path.join(process.cwd(), 'data', 'fan-videos.json');

const ALLOWED_HOSTS = [
  'youtube.com',
  'youtu.be',
  'm.youtube.com',
  'instagram.com',
  'tiktok.com',
  'x.com',
  'twitter.com',
];

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export function parseYoutubeId(input: string): string | undefined {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return undefined;
  }

  const host = url.hostname.replace(/^www\./, '');
  let candidate: string | null = null;

  if (host === 'youtu.be') {
    candidate = url.pathname.split('/')[1] ?? null;
  } else if (host === 'youtube.com' || host === 'm.youtube.com') {
    if (url.pathname === '/watch') {
      candidate = url.searchParams.get('v');
    } else {
      candidate = url.pathname.match(/^\/shorts\/([^/]+)/)?.[1] ?? null;
    }
  }

  return candidate && YOUTUBE_ID_PATTERN.test(candidate) ? candidate : undefined;
}

export function validateFanInput(body: unknown): FanValidation {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Dados inválidos.' };
  }

  const fields = body as Record<string, unknown>;

  if (fields.website !== undefined && fields.website !== null && fields.website !== '') {
    return { ok: false, error: 'Não foi possível enviar. Tente novamente.' };
  }

  const title = readString(fields, 'title');
  if (title.length < 3 || title.length > 120) {
    return { ok: false, error: 'O título deve ter entre 3 e 120 caracteres.' };
  }

  const creator = readString(fields, 'creator');
  if (creator.length < 2 || creator.length > 40) {
    return { ok: false, error: 'O nome do criador deve ter entre 2 e 40 caracteres.' };
  }

  const url = readString(fields, 'url');
  if (!isAllowedVideoUrl(url)) {
    return {
      ok: false,
      error: 'Use um link https do YouTube, Instagram, TikTok ou X/Twitter.',
    };
  }

  const note = readString(fields, 'note');
  if (note.length > 280) {
    return { ok: false, error: 'A nota deve ter no máximo 280 caracteres.' };
  }

  return {
    ok: true,
    value: { title, url, creator, note: note || undefined },
  };
}

function readString(fields: Record<string, unknown>, key: string): string {
  const value = fields[key];
  return typeof value === 'string' ? value.trim() : '';
}

function isAllowedVideoUrl(input: string): boolean {
  if (!input || input.length > 2048) return false;

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return false;
  }

  if (url.protocol !== 'https:') return false;
  return ALLOWED_HOSTS.includes(url.hostname.replace(/^www\./, ''));
}

async function readStore(): Promise<FanVideo[]> {
  try {
    const raw = await readFile(DATA_FILE, 'utf8');
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FanVideo[]) : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

async function writeStore(videos: FanVideo[]): Promise<void> {
  await mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tempFile = `${DATA_FILE}.${process.pid}.tmp`;
  await writeFile(tempFile, `${JSON.stringify(videos, null, 2)}\n`, 'utf8');
  await rename(tempFile, DATA_FILE);
}

let writeQueue: Promise<unknown> = Promise.resolve();

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task);
  writeQueue = run.catch(() => undefined);
  return run;
}

export function readFanVideos(): Promise<FanVideo[]> {
  return readStore();
}

export function addFanVideo(input: FanVideoInput): Promise<FanVideo> {
  return enqueueWrite(async () => {
    const videos = await readStore();
    const video: FanVideo = {
      id: crypto.randomUUID(),
      title: input.title,
      url: input.url,
      youtubeId: parseYoutubeId(input.url),
      creator: input.creator,
      note: input.note,
      submittedAt: new Date().toISOString(),
      status: 'pending',
    };
    videos.push(video);
    await writeStore(videos);
    return video;
  });
}

export async function listApprovedFanVideos(): Promise<FanVideo[]> {
  const videos = await readStore();
  return videos
    .filter((video) => video.status === 'approved')
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}
