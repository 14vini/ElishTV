import { addFanVideo, listApprovedFanVideos, validateFanInput } from '@/lib/fan-store';

export const dynamic = 'force-dynamic';

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_SUBMISSIONS = 5;
const submissionsByClient = new Map<string, number[]>();

function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  return forwarded?.split(',')[0]?.trim() || 'local';
}

function isRateLimited(key: string, now: number): boolean {
  const recent = (submissionsByClient.get(key) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS,
  );
  const limited = recent.length >= RATE_LIMIT_MAX_SUBMISSIONS;
  if (!limited) recent.push(now);
  submissionsByClient.set(key, recent);
  return limited;
}

export async function GET() {
  const videos = await listApprovedFanVideos();
  return Response.json({ videos });
}

export async function POST(request: Request) {
  if (isRateLimited(clientKey(request), Date.now())) {
    return Response.json(
      { error: 'Muitos envios. Tente novamente em alguns minutos.' },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Corpo da requisição inválido.' }, { status: 400 });
  }

  const result = validateFanInput(body);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  try {
    await addFanVideo(result.value);
  } catch {
    return Response.json({ error: 'Não foi possível salvar. Tente novamente.' }, { status: 500 });
  }

  return Response.json(
    { ok: true, message: 'Recebido! Vamos revisar antes de publicar.' },
    { status: 201 },
  );
}
