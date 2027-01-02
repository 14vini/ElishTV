#!/usr/bin/env node
// Human-flow UX audit using Chrome DevTools Protocol (no extra dependencies).
// Usage: node scripts/ux-audit.mjs   (expects a server at UX_BASE_URL or http://127.0.0.1:3000)
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = (process.env.UX_BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
const OUT = process.env.UX_OUT_DIR || 'screens/ux';
mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const results = [];
const consoleErrors = [];

const userDir = mkdtempSync(join(tmpdir(), 'ux-audit-'));
const port = 9400 + Math.floor(Math.random() * 300);
const chrome = spawn(
  CHROME,
  [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDir}`,
    '--headless=new',
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    '--disable-gpu',
    '--window-size=1440,1000',
    'about:blank',
  ],
  { stdio: 'ignore' },
);

async function getWs() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
      const data = await res.json();
      return data.webSocketDebuggerUrl;
    } catch {
      await sleep(200);
    }
  }
  throw new Error('Chrome did not start');
}

let send;
let evaluate;
let currentStep = 'boot';

async function waitFor(expression, timeout = 9000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const value = await evaluate(expression);
    if (value) return value;
    await sleep(150);
  }
  throw new Error(`Timeout waiting for: ${expression}`);
}

async function goto(path, waitExpression) {
  await send('Page.navigate', { url: `${BASE}${path}` });
  await sleep(800);
  await waitFor("document.readyState === 'complete'");
  // Wait for React hydration on the client ThemeToggle button before clicking client-only controls.
  await waitFor(
    "(() => { const el = document.querySelector('header button[aria-label^=\"Switch to\"]'); return Boolean(el) && Object.keys(el).some((key) => key.startsWith('__reactFiber$')); })()",
    12000,
  );
  if (waitExpression) await waitFor(waitExpression);
  await sleep(350);
}

async function click(expression) {
  const clicked = await evaluate(`(() => { const el = ${expression}; if (!el) return false; el.scrollIntoView({ block: 'center' }); el.click(); return true; })()`);
  if (!clicked) throw new Error(`Element not found for click: ${expression}`);
  await sleep(600);
}

async function mouseMove(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
}

async function screenshot(name) {
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(OUT, `${name}.png`), Buffer.from(shot.data, 'base64'));
}

async function setViewport(width, height, mobile = false) {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
  });
  await send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
}

async function scenario(name, fn) {
  currentStep = name;
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`PASS  ${name}`);
  } catch (error) {
    results.push({ name, ok: false, error: String(error?.message || error) });
    console.log(`FAIL  ${name} — ${error?.message || error}`);
    try {
      await screenshot(`fail-${name}`);
    } catch {
      // ignore screenshot failures
    }
  }
}

function expect(condition, message) {
  if (!condition) throw new Error(message);
}

try {
  const ws = new WebSocket(await getWs());
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
      return;
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      const text = msg.params.args.map((arg) => arg.value ?? arg.description ?? '').join(' ');
      if (!/youtube|ytimg|favicon/i.test(text)) {
        consoleErrors.push({ step: currentStep, type: 'console', text: text.slice(0, 300) });
      }
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      const detail = msg.params.exceptionDetails;
      const text = detail.exception?.description || detail.text || 'exception';
      consoleErrors.push({ step: currentStep, type: 'exception', text: String(text).slice(0, 300) });
    }
  };
  send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const msgId = ++id;
      pending.set(msgId, { resolve, reject });
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  evaluate = async (expression) => {
    const res = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    }
    return res.result?.value;
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await setViewport(1440, 1000, false);

  await scenario('desktop-hero-autoplay-sound', async () => {
    await goto('/', "document.body.innerText.includes('Continuar assistindo')");
    await waitFor(
      "Boolean(document.querySelector('main iframe[src*=\"youtube\"]'))",
      9000,
    );
    const heroIframe = await evaluate(
      "document.querySelector('main iframe[src*=\"youtube\"]')?.getAttribute('src') || ''",
    );
    expect(!/[?&]mute=1/.test(heroIframe), `Hero preview should request audio (not muted): ${heroIframe.slice(0, 140)}`);
    const slideBefore = await evaluate(
      "document.querySelector('button[aria-label^=\"Show slide \"][aria-current=\"true\"]')?.getAttribute('aria-label') || ''",
    );
    await waitFor(
      `document.querySelector('button[aria-label^="Show slide "][aria-current="true"]')?.getAttribute('aria-label') !== ${JSON.stringify(slideBefore)}`,
      8500,
    );
  });

  await scenario('desktop-home-hero', async () => {
    await goto('/', "document.body.innerText.includes('Continuar assistindo')");
    const headerCapsule = await evaluate("Boolean(document.querySelector('header'))");
    expect(headerCapsule, 'Header not rendered');
    await screenshot('desktop-home');
    await click("document.querySelector('main a[href^=\"/films/\"]:not([href*=\"#player\"])')");
    await waitFor("location.pathname.startsWith('/films/')");
    await sleep(500);
    const hasWhere = await evaluate("document.body.innerText.includes('Onde assistir')");
    expect(hasWhere, 'Film page missing Onde assistir');
    await screenshot('desktop-film-overview');
  });

  await scenario('desktop-home-editorial', async () => {
    await goto('/', "document.body.innerText.includes('Mais no acervo')");
    const layout = await evaluate(
      "(() => { const spotlight = document.querySelector('[data-weekly-spotlight]')?.getAttribute('data-weekly-spotlight') || ''; const ranks = document.querySelectorAll('[data-rank]').length; const eras = document.querySelectorAll('main section[aria-label=\"Explorar por era\"] a[href^=\"/eras\"]').length; const archiveLinks = document.querySelectorAll('main section[aria-label=\"Mais no acervo\"] a').length; const oldRows = ['Ao vivo & especiais', 'Últimos vídeos oficiais', 'Entrevistas'].filter((t) => Array.from(document.querySelectorAll('main section h2')).some((h) => h.innerText === t)); return { spotlight, ranks, eras, archiveLinks, oldRows }; })()",
    );
    expect(
      layout.spotlight && layout.ranks === 10 && layout.eras >= 4 && layout.archiveLinks >= 5 && layout.oldRows.length === 0,
      `Home editorial layout unexpected: ${JSON.stringify(layout)}`,
    );
    const continueCards = await evaluate(
      "(() => { const cards = Array.from(document.querySelectorAll('[data-continue-slug]')); return { count: cards.length, labels: cards.map((c) => c.innerText.includes('Faltam ')), progressbar: cards.every((c) => Boolean(c.querySelector('[role=\"progressbar\"]'))) }; })()",
    );
    expect(
      continueCards.count >= 3 && continueCards.labels.every(Boolean) && continueCards.progressbar,
      `Continue watching cards unexpected: ${JSON.stringify(continueCards)}`,
    );
    // Progresso local: item salvo entra na frente; concluído sai da lista.
    await evaluate(
      "localStorage.setItem('eilish-tv:watch-progress', JSON.stringify([{ slug: 'chihiro', title: 'CHIHIRO', type: 'Music Video', year: 2024, duration: '5m 24s', eraId: 'hit-me-hard-and-soft', imageAlt: 'CHIHIRO', artworkSrc: '/images/real-hmhas-tour-detroit.jpg', progress: 0.4, updatedAt: Date.now() }, { slug: 'live-at-the-o2', title: 'Billie Eilish: Live at the O2 (Extended Cut)', type: 'Concert Film', year: 2023, duration: '1h 45m', eraId: 'happier-than-ever', imageAlt: 'O2', artworkSrc: '/images/real-happier-o2-2022.jpg', progress: 1, updatedAt: Date.now() - 1000 }]))",
    );
    await goto('/', "Boolean(document.querySelector('[data-continue-slug]'))");
    const merged = await evaluate(
      "(() => { const cards = Array.from(document.querySelectorAll('[data-continue-slug]')); return { slugs: cards.map((c) => c.getAttribute('data-continue-slug')), firstText: cards[0]?.innerText || '' }; })()",
    );
    expect(
      merged.slugs[0] === 'chihiro' && !merged.slugs.includes('live-at-the-o2') && merged.firstText.includes('Faltam '),
      `Local progress merge failed: ${JSON.stringify(merged)}`,
    );
    await evaluate("localStorage.removeItem('eilish-tv:watch-progress')");
    await screenshot('desktop-home-editorial');
  });

  await scenario('desktop-film-unified-player', async () => {
    await goto('/', "document.body.innerText.includes('Top 10')");
    await click("Array.from(document.querySelectorAll('main a[href^=\"/films/\"]')).find(a => a.href.includes('birds-of-a-feather'))");
    await waitFor("location.pathname === '/films/birds-of-a-feather'");
    await waitFor("document.querySelector('h1')?.innerText.includes('BIRDS OF A FEATHER')");
    await screenshot('desktop-film-detail');
    // Player e detalhes vivem na mesma tela: sem cliques extras de navegação.
    await waitFor("Boolean(document.querySelector('#player button[aria-label^=\"Reproduzir \"]'))");
    const layout = await evaluate(
      "(() => { const header = Boolean(document.querySelector('header')); const btn = document.querySelector('#player button[aria-label^=\"Reproduzir \"]'); const rect = btn ? btn.getBoundingClientRect() : null; const huge = Boolean(document.querySelector('.h-dvh')); return { header, huge, width: rect ? Math.round(rect.width) : 0, height: rect ? Math.round(rect.height) : 0, where: document.body.innerText.includes('Onde assistir') }; })()",
    );
    expect(layout.header && !layout.huge && layout.where, `Film page should unify player and details: ${JSON.stringify(layout)}`);
    expect(layout.width <= 1000 && layout.width >= 320, `Player width should be compact (<=1000px), got ${layout.width}`);
    await screenshot('desktop-watch-youtube');
    await click("document.querySelector('#player button[aria-label^=\"Reproduzir \"]')");
    await waitFor("Boolean(document.querySelector('#player iframe[src*=\"youtube\"], #player [role=\"alert\"]'))", 12000);
  });

  await scenario('desktop-shows-archive', async () => {
    await goto('/shows', "document.body.innerText.includes('Arquivo cronológico')");
    const showCount = await evaluate("document.querySelectorAll('main a[href^=\"/shows/\"]').length");
    expect(showCount >= 300, `Expected the full shows archive (300+), got ${showCount}`);
    const envNotice = await evaluate(
      "document.body.innerText.includes('SETLISTFM_API_KEY') || document.body.innerText.includes('TICKETMASTER_API_KEY') || document.body.innerText.includes('Preencha')",
    );
    expect(!envNotice, 'Shows page should not expose API-key setup warnings');
    await screenshot('desktop-shows');
    await click("Array.from(document.querySelectorAll('main a[href^=\"/shows/\"]')).find(a => !a.innerText.includes('Em breve'))");
    await waitFor("location.pathname.startsWith('/shows/')");
    await sleep(500);
    const hasSetlist = await evaluate("document.body.innerText.includes('Setlist')");
    expect(hasSetlist, 'Show page missing Setlist panel');
    const hasSearch = await evaluate("Boolean(document.querySelector('#show-video-query'))");
    expect(hasSearch, 'Show page missing video search input');
    // Keyless YouTube fallback should find fan videos and show the in-page player (or a clear fallback message).
    await waitFor(
      "Boolean(document.querySelector('button[aria-label^=\"Reproduzir \"]')) || document.body.innerText.includes('Abrir busca no YouTube')",
      20000,
    );
    await screenshot('desktop-show-detail');
    await goto('/shows', "document.body.innerText.includes('Arquivo cronológico')");
    await click("Array.from(document.querySelectorAll('main a[href^=\"/shows/\"]')).find(a => a.innerText.includes('Em breve'))");
    await waitFor("location.pathname.startsWith('/shows/')");
    await sleep(400);
    const upcomingNotice = await evaluate("document.body.innerText.includes('Show futuro') && !document.querySelector('#show-video-query')");
    expect(upcomingNotice, 'Upcoming show should show the future-show notice instead of auto-searching videos');
    await screenshot('desktop-show-upcoming');
  });

  await scenario('desktop-videos-switch', async () => {
    await goto('/videos?tab=canal', "document.body.innerText.includes('Canal oficial')");
    await waitFor("document.body.innerText.includes('Fila oficial')");
    const ytEnvNotice = await evaluate("document.body.innerText.includes('YOUTUBE_API_KEY')");
    expect(!ytEnvNotice, 'Canal oficial tab should not expose YOUTUBE_API_KEY setup text');
    await screenshot('desktop-videos-channel');
    await click("Array.from(document.querySelectorAll('main button')).find(b => b.innerText.trim().startsWith('CHIHIRO'))");
    await waitFor("location.search.includes('v=BY_XwvKogC8')");
    await waitFor("document.querySelector('main h2')?.innerText.includes('CHIHIRO')");
  });

  await scenario('desktop-player-click-to-load', async () => {
    await goto('/videos?tab=canal', "document.body.innerText.includes('Canal oficial')");
    await waitFor("document.body.innerText.includes('Fila oficial')");
    await click("document.querySelector('button[aria-label^=\"Reproduzir \"]')");
    await waitFor("Boolean(document.querySelector('iframe[src*=\"youtube\"], [role=\"alert\"]'))", 12000);
    const state = await evaluate(
      "({ iframe: document.querySelector('iframe[src*=\"youtube\"]')?.src || '', alert: document.querySelector('[role=\"alert\"]')?.innerText.slice(0, 120) || '' })",
    );
    expect(
      state.iframe.includes('/embed/V9PVRfjEBTI') || state.alert.length > 0,
      `Player neither mounted YouTube iframe nor showed fallback: ${JSON.stringify(state)}`,
    );
    await sleep(1200);
    await screenshot('desktop-videos-playing');
  });

  await scenario('desktop-clips-organization', async () => {
    await goto('/videos', "document.body.innerText.includes('Videoclipes')");
    await waitFor("Boolean(document.querySelector('section[aria-label=\"Palco do clipe selecionado\"]'))");
    await waitFor("document.querySelectorAll('main a[href^=\"/films/\"][href*=\"#player\"]').length >= 20");
    const modes = await evaluate(
      "['Todos','Por era','Por álbum'].every((label) => Array.from(document.querySelectorAll('main button')).some((b) => b.innerText.trim().startsWith(label)))",
    );
    expect(modes, 'Missing gallery mode buttons (Todos / Por era / Por álbum)');
    await screenshot('desktop-videos-clips');
    // Hovering a card in the drawer should select it in the Apple TV-style stage.
    const cardRect = await evaluate(
      "(() => { const card = Array.from(document.querySelectorAll('main a[href^=\"/films/\"][href*=\"#player\"]')).find((a) => (a.getAttribute('aria-label') || '').includes('CHIHIRO')); if (!card) return null; card.scrollIntoView({ block: 'center' }); const r = card.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()",
    );
    expect(cardRect, 'CHIHIRO clip card not found in drawer');
    await mouseMove(10, 10);
    await sleep(250);
    await mouseMove(cardRect.x, cardRect.y);
    await waitFor(
      "Array.from(document.querySelectorAll('section[aria-label=\"Palco do clipe selecionado\"] h2')).some((h) => h.innerText.includes('CHIHIRO'))",
      5000,
    );
    await screenshot('desktop-videos-clips-stage');
    await click("Array.from(document.querySelectorAll('main button')).find(b => b.innerText.trim() === 'Por era')");
    await waitFor("document.body.innerText.includes('ERA IV')");
    await click("Array.from(document.querySelectorAll('main button')).find(b => b.innerText.trim() === 'Por álbum')");
    await waitFor("document.body.innerText.includes('Singles e trilhas')");
    await screenshot('desktop-videos-clips-albums');
    await click("document.querySelector('main a[href^=\"/films/\"][href*=\"#player\"]')");
    await waitFor("location.pathname.startsWith('/films/')");
  });

  await scenario('desktop-music-discography', async () => {
    await goto('/music', "document.body.innerText.includes('Discografia')");
    await waitFor(
      "(() => { const imgs = Array.from(document.querySelectorAll('main img[src*=\"/images/covers/\"]')); return imgs.length >= 5 && imgs[0].complete && imgs[0].naturalWidth > 0; })()",
    );
    await screenshot('desktop-music-albums');
    const hasClipAction = await evaluate("document.querySelectorAll('a[aria-label^=\"Assistir ao clipe\"]').length >= 1");
    expect(hasClipAction, 'Album tracklist should expose a Clipe/Assistir action');
    // Vinyl disc slides out of the sleeve when hovering an album cover.
    const discSel = "[role=\"radio\"][aria-label^=\"Happier Than Ever\"] [data-vinyl-disc]";
    await mouseMove(10, 10);
    await sleep(600);
    const discBefore = await evaluate(`getComputedStyle(document.querySelector('${discSel}')).transform`);
    const albumRect = await evaluate(
      "(() => { const el = document.querySelector('[role=\"radio\"][aria-label^=\"Happier Than Ever\"]'); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x + r.width * 0.35, y: r.y + r.height * 0.35 }; })()",
    );
    expect(albumRect, 'Album card Happier Than Ever not found');
    await mouseMove(albumRect.x, albumRect.y);
    await sleep(750);
    const discAfter = await evaluate(`getComputedStyle(document.querySelector('${discSel}')).transform`);
    expect(discAfter !== discBefore, `Vinyl disc should slide out on hover (${discBefore} -> ${discAfter})`);
    await screenshot('desktop-music-vinyl-hover');
    await mouseMove(10, 10);
    // Clicking an album must clearly select it and update the deck/tracklist panel.
    await click("document.querySelector('[role=\"radio\"][aria-label^=\"Happier Than Ever\"]')");
    await waitFor("document.querySelector('main h2')?.innerText.includes('Happier Than Ever')", 5000);
    const selectedState = await evaluate(
      "document.querySelector('[role=\"radio\"][aria-label^=\"Happier Than Ever\"]')?.getAttribute('aria-checked')",
    );
    expect(selectedState === 'true', 'Clicked album was not marked as selected');
    await sleep(500);
    await screenshot('desktop-music-album-selected');
    await click("Array.from(document.querySelectorAll('[role=\"tab\"]')).find(b => b.innerText.trim() === 'Músicas')");
    await waitFor("Boolean(document.querySelector('#songs-type'))");
    await waitFor("document.querySelectorAll('[role=\"tabpanel\"] li').length >= 50");
    const songsText = await evaluate("document.querySelector('[role=\"tabpanel\"]')?.innerText || ''");
    expect(songsText.includes('ocean eyes') && songsText.includes('HIT ME HARD AND SOFT'), 'All songs list missing expected tracks');
    const externalLinks = await evaluate("document.querySelectorAll('[role=\"tabpanel\"] a[href^=\"https://\"]').length");
    expect(externalLinks >= 50, `Expected YouTube/Spotify/Apple links per song, got ${externalLinks}`);
    await screenshot('desktop-music-songs');
    // Extra info lives in compact selects now (type filter: Singles & features).
    await evaluate(
      "(() => { const el = document.querySelector('#songs-type'); const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; setter.call(el, 'other'); el.dispatchEvent(new Event('change', { bubbles: true })); })()",
    );
    await waitFor("document.querySelectorAll('[role=\"tabpanel\"] li').length >= 10 && document.querySelectorAll('[role=\"tabpanel\"] li').length < 45");
  });

  await scenario('desktop-eras-color-covers', async () => {
    await goto('/eras', "document.body.innerText.includes('Arquivo das eras')");
    await waitFor(
      "(() => { const img = document.querySelector('main img[src*=\"/images/covers/era-\"]'); return Boolean(img) && img.complete && img.naturalWidth > 0; })()",
    );
    const before = await evaluate(
      "({ bg: getComputedStyle(document.querySelector('[data-era-surface]')).backgroundColor, cover: document.querySelector('main [data-era-cover-active] img')?.getAttribute('src') || '' })",
    );
    await click("Array.from(document.querySelectorAll('nav[aria-label=\"Filtrar por era\"] a')).find(a => a.innerText.includes('Happier'))");
    await waitFor("location.search.includes('era=happier-than-ever')");
    await sleep(900);
    const after = await evaluate(
      "({ bg: getComputedStyle(document.querySelector('[data-era-surface]')).backgroundColor, cover: document.querySelector('main [data-era-cover-active] img')?.getAttribute('src') || '' })",
    );
    expect(after.cover.includes('happier-than-ever'), `Era hero cover did not switch: ${after.cover}`);
    expect(before.bg !== after.bg, `Background color did not change with era (${before.bg} -> ${after.bg})`);
    await screenshot('desktop-eras-happier');
  });

  await scenario('desktop-dynamic-era-backgrounds', async () => {
    const surfaceState = () =>
      "(() => { const el = document.querySelector('[data-era-surface]'); return { bg: getComputedStyle(el).backgroundColor, active: el.hasAttribute('data-era-active') }; })()";

    // Sem seleção de cor: fundo cinza escuro neutro.
    await goto('/shows', "document.body.innerText.includes('Arquivo cronológico')");
    const neutral = await evaluate(surfaceState());
    expect(
      !neutral.active && neutral.bg === 'rgb(16, 19, 27)',
      `Neutral page should keep the gray background (${JSON.stringify(neutral)})`,
    );

    // Música: o álbum selecionado pinta o fundo com a cor da era.
    await goto('/music', "document.body.innerText.includes('Discografia')");
    await sleep(700);
    const albumBefore = await evaluate(surfaceState());
    await click("document.querySelector('[role=\"radio\"][aria-label^=\"Happier Than Ever\"]')");
    await waitFor(
      "document.querySelector('[role=\"radio\"][aria-label^=\"Happier Than Ever\"]')?.getAttribute('aria-checked') === 'true'",
    );
    await sleep(800);
    const albumAfter = await evaluate(surfaceState());
    expect(
      albumAfter.active && albumAfter.bg !== albumBefore.bg,
      `Album selection should tint the background (${albumBefore.bg} -> ${albumAfter.bg})`,
    );

    // Vídeos: o clipe selecionado no palco troca o fundo.
    await goto('/videos', "document.body.innerText.includes('Videoclipes')");
    await waitFor("document.querySelectorAll('main a[href^=\"/films/\"][href*=\"#player\"]').length >= 20");
    const videoBefore = await evaluate(surfaceState());
    const otherEraRect = await evaluate(
      "(() => { const card = Array.from(document.querySelectorAll('main a[href^=\"/films/\"][href*=\"#player\"]')).find((a) => (a.getAttribute('aria-label') || '').includes('everything i wanted')); if (!card) return null; card.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); const r = card.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()",
    );
    expect(otherEraRect, 'everything i wanted clip card not found');
    await mouseMove(10, 10);
    await sleep(300);
    await mouseMove(otherEraRect.x, otherEraRect.y);
    await waitFor(
      "Array.from(document.querySelectorAll('section[aria-label=\"Palco do clipe selecionado\"] h2')).some((h) => h.innerText.includes('everything i wanted'))",
      5000,
    );
    await sleep(800);
    const videoAfter = await evaluate(surfaceState());
    expect(
      videoAfter.bg !== videoBefore.bg,
      `Clip selection should tint the background (${videoBefore.bg} -> ${videoAfter.bg})`,
    );

    // Tour: hover pinta o fundo com a cor da turnê e sair volta ao neutro.
    await goto('/tours', "document.body.innerText.includes('Turnês')");
    await sleep(400);
    const tourRect = await evaluate(
      "(() => { const card = document.querySelector('main a[href=\"/tours/hit-me-hard-and-soft-tour\"]'); if (!card) return null; card.scrollIntoView({ block: 'center' }); const r = card.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()",
    );
    expect(tourRect, 'Tour card not found on /tours');
    await mouseMove(10, 10);
    await sleep(250);
    await mouseMove(tourRect.x, tourRect.y);
    await waitFor("document.querySelector('[data-era-surface]').hasAttribute('data-era-active')", 4000);
    await sleep(700);
    const tourHover = await evaluate(surfaceState());
    expect(
      tourHover.active && tourHover.bg !== neutral.bg,
      `Tour hover should tint the background (${tourHover.bg})`,
    );
    await mouseMove(10, 10);
    await waitFor("!document.querySelector('[data-era-surface]').hasAttribute('data-era-active')", 4000);
  });

  await scenario('desktop-tour-preview-hover', async () => {
    await goto('/tours', "document.body.innerText.includes('Arquivo de shows')");
    const rect = await evaluate(
      "(() => { const card = document.querySelector('main a[href=\"/tours/hit-me-hard-and-soft-tour\"]'); if (!card) return null; card.scrollIntoView({ block: 'center' }); const r = card.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()",
    );
    expect(rect, 'Tour card not found on /tours');
    await mouseMove(10, 10);
    await sleep(300);
    await mouseMove(rect.x, rect.y);
    await waitFor(
      "Boolean(document.querySelector('a[href=\"/tours/hit-me-hard-and-soft-tour\"] iframe[src*=\"youtube\"]'))",
      10000,
    );
    await sleep(800);
    await screenshot('desktop-tours-hover-preview');
    await mouseMove(10, 10);
    await waitFor(
      "!document.querySelector('a[href=\"/tours/hit-me-hard-and-soft-tour\"] iframe')",
      6000,
    );
    await goto('/', "document.body.innerText.includes('Turnês em vídeo')");
    const homeHasPreviews = await evaluate(
      "document.querySelectorAll('main a[href^=\"/tours/\"]').length >= 7",
    );
    expect(homeHasPreviews, 'Home should show the tour cards with previews');
  });

  await scenario('desktop-carousel-scroll', async () => {
    await goto('/', "document.body.innerText.includes('Continuar assistindo')");
    // Hero prev/next arrows only appear while the mouse is over the carousel.
    const arrowBefore = await evaluate(
      "getComputedStyle(document.querySelector('button[aria-label=\"Próximo slide\"]')).opacity",
    );
    expect(Number(arrowBefore) < 0.1, `Hero arrow should be hidden without hover (opacity ${arrowBefore})`);
    await mouseMove(720, 380);
    await sleep(500);
    const arrowHover = await evaluate(
      "getComputedStyle(document.querySelector('button[aria-label=\"Próximo slide\"]')).opacity",
    );
    expect(Number(arrowHover) > 0.9, `Hero arrow should appear on hover (opacity ${arrowHover})`);
    await mouseMove(10, 990);
    const rowLabel = 'Conteúdo: Top 10 no Eilish TV+';
    const before = await evaluate(
      `(() => { const row = document.querySelector('[role="region"][aria-label="${rowLabel}"]'); return row ? row.scrollLeft : -1; })()`,
    );
    expect(before >= 0, 'ContentRow region "Top 10 no Eilish TV+" not found');
    await click("document.querySelector('button[aria-label=\"Rolar Top 10 no Eilish TV+ para a direita\"]')");
    await sleep(1000);
    const after = await evaluate(
      `(() => { const row = document.querySelector('[role="region"][aria-label="${rowLabel}"]'); return row ? row.scrollLeft : -1; })()`,
    );
    expect(after > before, `ContentRow did not scroll with arrow (${before} -> ${after})`);
    const slideBefore = await evaluate("document.querySelector('button[aria-label^=\"Show slide \"][aria-current=\"true\"]')?.getAttribute('aria-label') || ''");
    await click("document.querySelector('button[aria-label=\"Próximo slide\"]')");
    await sleep(900);
    const slideAfter = await evaluate("document.querySelector('button[aria-label^=\"Show slide \"][aria-current=\"true\"]')?.getAttribute('aria-label') || ''");
    expect(slideAfter && slideAfter !== slideBefore, `Hero carousel did not advance with arrow (${slideBefore} -> ${slideAfter})`);
    await screenshot('desktop-home-after-carousel');
  });

  await scenario('desktop-news-language', async () => {
    await goto('/news', "document.body.innerText.includes('Últimas notícias')");
    const count = await evaluate("document.querySelectorAll('main a[target=\"_blank\"]').length");
    expect(count > 0, 'No news cards rendered');
    await screenshot('desktop-news');
    await click("Array.from(document.querySelectorAll('nav[aria-label=\"Filtrar notícias por idioma\"] a')).find(a => a.innerText.includes('English'))");
    await waitFor("location.search.includes('lang=en')");
    await sleep(600);
    const countEn = await evaluate("document.querySelectorAll('main a[target=\"_blank\"]').length");
    expect(countEn > 0, 'No English news cards rendered');
  });

  await scenario('desktop-search-typing', async () => {
    await goto('/search', "Boolean(document.querySelector('form[role=\"search\"] input'))");
    await evaluate(`(() => {
      const el = document.querySelector('form[role="search"] input');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(el, 'chihiro');
      el.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await waitFor("location.search.includes('q=chihiro')");
    await waitFor("document.body.innerText.includes('CHIHIRO')");
    await screenshot('desktop-search');
  });

  await scenario('desktop-theme-toggle', async () => {
    await goto('/', "document.body.innerText.includes('Continuar assistindo')");
    await click("document.querySelector('header button[aria-label^=\"Switch to\"]')");
    await waitFor("document.documentElement.dataset.theme === 'light'");
    await sleep(500);
    await screenshot('desktop-home-light');
    await click("document.querySelector('header button[aria-label^=\"Switch to\"]')");
    await waitFor("document.documentElement.dataset.theme === 'dark'");
  });

  await scenario('desktop-fans-form', async () => {
    await goto('/fans', "document.body.innerText.includes('Enviar um vídeo')");
    const fields = await evaluate("['#fan-title','#fan-creator','#fan-url','#fan-note'].filter(s => document.querySelector(s)).length");
    expect(fields === 4, `Expected 4 fan form fields, got ${fields}`);
    await screenshot('desktop-fans');
  });

  await scenario('mobile-tabs-and-overflow', async () => {
    await setViewport(390, 844, true);
    await goto('/', "document.body.innerText.includes('Continuar assistindo')");
    const tabs = await evaluate("Array.from(document.querySelectorAll('nav[aria-label=\"Mobile navigation\"] a')).map(a => a.innerText.trim())");
    expect(tabs.length === 5, `Expected 5 mobile tabs, got ${tabs.length}`);
    expect(tabs.join(',').includes('Início') && tabs.join(',').includes('Shows') && tabs.join(',').includes('Música'), 'Mobile tabs labels missing');
    const homeOverflow = await evaluate('document.documentElement.scrollWidth - window.innerWidth');
    expect(homeOverflow <= 1, `Home horizontal overflow ${homeOverflow}px`);
    await screenshot('mobile-home');
    await click("Array.from(document.querySelectorAll('nav[aria-label=\"Mobile navigation\"] a')).find(a => a.innerText.includes('Shows'))");
    await waitFor("location.pathname === '/shows'");
    await sleep(500);
    const showsOverflow = await evaluate('document.documentElement.scrollWidth - window.innerWidth');
    expect(showsOverflow <= 1, `Shows horizontal overflow ${showsOverflow}px`);
    await screenshot('mobile-shows');
    await goto('/videos', "document.body.innerText.includes('Videoclipes')");
    const videosOverflow = await evaluate('document.documentElement.scrollWidth - window.innerWidth');
    expect(videosOverflow <= 1, `Videos horizontal overflow ${videosOverflow}px`);
    await screenshot('mobile-videos');
    await goto('/news', "document.body.innerText.includes('Últimas notícias')");
    const newsOverflow = await evaluate('document.documentElement.scrollWidth - window.innerWidth');
    expect(newsOverflow <= 1, `News horizontal overflow ${newsOverflow}px`);
    await screenshot('mobile-news');
    await goto('/music', "document.body.innerText.includes('Discografia')");
    const musicOverflow = await evaluate('document.documentElement.scrollWidth - window.innerWidth');
    expect(musicOverflow <= 1, `Music horizontal overflow ${musicOverflow}px`);
    await screenshot('mobile-music');
  });

  const failed = results.filter((item) => !item.ok);
  const report = {
    base: BASE,
    finishedAt: new Date().toISOString(),
    passed: results.length - failed.length,
    failed: failed.length,
    results,
    consoleErrors,
  };
  writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`\n${report.passed}/${results.length} scenarios passed; ${consoleErrors.length} console error(s).`);
  if (consoleErrors.length > 0) {
    console.log('Console errors:');
    for (const err of consoleErrors.slice(0, 10)) console.log(` - [${err.step}] ${err.text}`);
  }
  process.exitCode = failed.length > 0 ? 1 : 0;
  ws.close();
} finally {
  chrome.kill('SIGKILL');
  try {
    rmSync(userDir, { recursive: true, force: true });
  } catch {
    // ignore cleanup errors
  }
}
