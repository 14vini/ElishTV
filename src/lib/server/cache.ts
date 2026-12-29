// Server-only: file-backed cache for external APIs (YouTube, Google News, Setlist.fm).
// Keeps responses under data/cache so refreshes and restarts don't burn API quota.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

interface CacheEnvelope<T> {
  value: T;
  cachedAt: string;
}

const memory = new Map<string, { value: unknown; cachedAt: number }>();
const writeQueues = new Map<string, Promise<void>>();

function cacheDir(): string {
  return path.join(process.cwd(), 'data', 'cache');
}

export function getCacheDir(): string {
  return cacheDir();
}

function fileFor(key: string): string {
  const slug = key
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const hash = createHash('sha1').update(key).digest('hex').slice(0, 10);
  return path.join(cacheDir(), `${slug || 'cache'}-${hash}.json`);
}

async function readDisk<T>(key: string): Promise<{ value: T; cachedAt: number } | null> {
  try {
    const raw = await readFile(fileFor(key), 'utf8');
    const parsed = JSON.parse(raw) as CacheEnvelope<T>;
    if (!parsed || typeof parsed !== 'object' || !('value' in parsed)) return null;
    const cachedAt = Date.parse(parsed.cachedAt);
    return { value: parsed.value, cachedAt: Number.isFinite(cachedAt) ? cachedAt : 0 };
  } catch {
    return null;
  }
}

async function writeDisk<T>(key: string, value: T): Promise<void> {
  const file = fileFor(key);
  const previous = writeQueues.get(file) ?? Promise.resolve();
  const next = previous
    .catch(() => undefined)
    .then(async () => {
      await mkdir(path.dirname(file), { recursive: true });
      const envelope: CacheEnvelope<T> = { value, cachedAt: new Date().toISOString() };
      const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
      await writeFile(temp, JSON.stringify(envelope), 'utf8');
      await rename(temp, file);
    });
  writeQueues.set(file, next);
  try {
    await next;
  } finally {
    if (writeQueues.get(file) === next) writeQueues.delete(file);
  }
}

export interface CachedResult<T> {
  value: T;
  stale: boolean;
  cachedAt: string;
}

export async function setCached<T>(key: string, value: T): Promise<void> {
  memory.set(key, { value, cachedAt: Date.now() });
  await writeDisk(key, value);
}

export async function getCached<T>(
  key: string,
  ttlMs: number,
  loader: () => Promise<T>,
  options: { allowStale?: boolean } = {},
): Promise<CachedResult<T>> {
  const now = Date.now();
  const fromMemory = memory.get(key);
  if (fromMemory && now - fromMemory.cachedAt < ttlMs) {
    return { value: fromMemory.value as T, stale: false, cachedAt: new Date(fromMemory.cachedAt).toISOString() };
  }

  let disk = await readDisk<T>(key);
  if (disk && now - disk.cachedAt < ttlMs) {
    memory.set(key, { value: disk.value, cachedAt: disk.cachedAt });
    return { value: disk.value, stale: false, cachedAt: new Date(disk.cachedAt).toISOString() };
  }

  try {
    const value = await loader();
    await setCached(key, value);
    return { value, stale: false, cachedAt: new Date().toISOString() };
  } catch (error) {
    if (options.allowStale !== false) {
      if (fromMemory) {
        return { value: fromMemory.value as T, stale: true, cachedAt: new Date(fromMemory.cachedAt).toISOString() };
      }
      if (!disk) disk = await readDisk<T>(key);
      if (disk) {
        memory.set(key, { value: disk.value, cachedAt: disk.cachedAt });
        return { value: disk.value, stale: true, cachedAt: new Date(disk.cachedAt).toISOString() };
      }
    }
    throw error;
  }
}
