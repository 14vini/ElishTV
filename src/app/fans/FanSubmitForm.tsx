'use client';

import { useState, type FormEvent } from 'react';
import Button from '@/shared/ui/Button';

type Status = 'idle' | 'submitting' | 'success' | 'error';

const fieldClass =
  'w-full rounded-md border border-outline-variant/25 bg-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

const labelClass = 'font-label text-label-md text-on-surface';

export default function FanSubmitForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      title: String(data.get('title') ?? ''),
      url: String(data.get('url') ?? ''),
      creator: String(data.get('creator') ?? ''),
      note: String(data.get('note') ?? ''),
      website: String(data.get('website') ?? ''),
    };

    setStatus('submitting');
    setMessage(null);

    try {
      const response = await fetch('/api/fans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await response.json().catch(() => null)) as {
        message?: string;
        error?: string;
      } | null;

      if (response.ok) {
        form.reset();
        setStatus('success');
        setMessage(json?.message ?? 'Recebido! Vamos revisar antes de publicar.');
      } else {
        setStatus('error');
        setMessage(json?.error ?? 'Não foi possível enviar agora. Tente novamente.');
      }
    } catch {
      setStatus('error');
      setMessage('Falha de conexão. Tente novamente.');
    }
  }

  const submitting = status === 'submitting';

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-gutter-sm rounded-lg border border-outline-variant/25 bg-surface-container-low p-gutter-md"
    >
      <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
        <div className="flex flex-col gap-gutter-xs">
          <label htmlFor="fan-title" className={labelClass}>
            Título do vídeo
          </label>
          <input
            id="fan-title"
            name="title"
            type="text"
            required
            minLength={3}
            maxLength={120}
            placeholder="Ex.: Ocean Eyes ao vivo (fan cam)"
            className={fieldClass}
          />
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <label htmlFor="fan-creator" className={labelClass}>
            Seu nome ou apelido
          </label>
          <input
            id="fan-creator"
            name="creator"
            type="text"
            required
            minLength={2}
            maxLength={40}
            autoComplete="nickname"
            placeholder="Como quer ser creditado"
            className={fieldClass}
          />
        </div>
      </div>

      <div className="flex flex-col gap-gutter-xs">
        <label htmlFor="fan-url" className={labelClass}>
          Link do vídeo
        </label>
        <input
          id="fan-url"
          name="url"
          type="url"
          required
          placeholder="https://www.youtube.com/watch?v=…"
          className={fieldClass}
        />
        <p className="font-body text-body-md text-on-surface-variant">
          Aceitamos YouTube, Instagram, TikTok e X/Twitter (somente https).
        </p>
      </div>

      <div className="flex flex-col gap-gutter-xs">
        <label htmlFor="fan-note" className={labelClass}>
          Nota <span className="text-on-surface-variant">(opcional)</span>
        </label>
        <textarea
          id="fan-note"
          name="note"
          rows={3}
          maxLength={280}
          placeholder="Contexto curto sobre o vídeo"
          className={`${fieldClass} resize-y`}
        />
      </div>

      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only"
      />

      <div className="flex flex-col gap-gutter-sm sm:flex-row sm:items-center sm:justify-between">
        <p
          role={status === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={
            status === 'error'
              ? 'font-body text-body-md text-error'
              : 'font-body text-body-md text-on-surface-variant'
          }
        >
          {message ?? ''}
        </p>
        <Button
          variant="accent"
          type="submit"
          disabled={submitting}
          className="disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Enviando…' : 'Enviar vídeo'}
        </Button>
      </div>
    </form>
  );
}
