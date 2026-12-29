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

  await scenario('desktop-home-hero', async () => {
    await goto('/', "document.body.innerText.includes('Continuar assistindo')");
    const headerCapsule = await evaluate("Boolean(document.querySelector('header'))");
    expect(headerCapsule, 'Header not rendered');
    await screenshot('desktop-home');
    await click("document.querySelector('main a[href^=\"/watch/\"]')");
    await waitFor("location.pathname.startsWith('/watch/')");
    await sleep(500);
    const hasWhere = await evaluate("document.body.innerText.includes('Onde assistir')");
    expect(hasWhere, 'Watch page missing Onde assistir');
    await screenshot('desktop-watch');
  });

  await scenario('desktop-film-to-watch', async () => {
    await goto('/', "document.body.innerText.includes('Top 10')");
    await click("Array.from(document.querySelectorAll('main a[href^=\"/films/\"]')).find(a => a.href.includes('birds-of-a-feather'))");
    await waitFor("location.pathname === '/films/birds-of-a-feather'");
    await waitFor("document.querySelector('h1')?.innerText.includes('BIRDS OF A FEATHER')");
    await screenshot('desktop-film-detail');
    await click("document.querySelector('a[href^=\"/watch/\"]')");
    await waitFor("location.pathname === '/watch/birds-of-a-feather'");
    await sleep(500);
    await screenshot('desktop-watch-youtube');
  });

  await scenario('desktop-shows-archive', async () => {
    await goto('/shows', "document.body.innerText.includes('Arquivo cronológico')");
    await click("Array.from(document.querySelectorAll('main a[href^=\"/shows/\"]')).find(a => !a.innerText.includes('Em breve'))");
    await waitFor("location.pathname.startsWith('/shows/')");
    await sleep(500);
    const hasSetlist = await evaluate("document.body.innerText.includes('Setlist')");
    expect(hasSetlist, 'Show page missing Setlist panel');
    const hasSearch = await evaluate("Boolean(document.querySelector('#show-video-query'))");
    expect(hasSearch, 'Show page missing video search input');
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
    await goto('/videos', "document.body.innerText.includes('Vídeos Oficiais')");
    await screenshot('desktop-videos');
    await click("Array.from(document.querySelectorAll('main button')).find(b => b.innerText.trim().startsWith('CHIHIRO'))");
    await waitFor("location.search.includes('v=BY_XwvKogC8')");
    await waitFor("document.querySelector('main h2')?.innerText.includes('CHIHIRO')");
  });

  await scenario('desktop-player-click-to-load', async () => {
    await goto('/videos', "document.body.innerText.includes('Vídeos Oficiais')");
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
    expect(tabs.join(',').includes('Início') && tabs.join(',').includes('Shows'), 'Mobile tabs labels missing');
    const homeOverflow = await evaluate('document.documentElement.scrollWidth - window.innerWidth');
    expect(homeOverflow <= 1, `Home horizontal overflow ${homeOverflow}px`);
    await screenshot('mobile-home');
    await click("Array.from(document.querySelectorAll('nav[aria-label=\"Mobile navigation\"] a')).find(a => a.innerText.includes('Shows'))");
    await waitFor("location.pathname === '/shows'");
    await sleep(500);
    const showsOverflow = await evaluate('document.documentElement.scrollWidth - window.innerWidth');
    expect(showsOverflow <= 1, `Shows horizontal overflow ${showsOverflow}px`);
    await screenshot('mobile-shows');
    await goto('/videos', "document.body.innerText.includes('Vídeos Oficiais')");
    const videosOverflow = await evaluate('document.documentElement.scrollWidth - window.innerWidth');
    expect(videosOverflow <= 1, `Videos horizontal overflow ${videosOverflow}px`);
    await screenshot('mobile-videos');
    await goto('/news', "document.body.innerText.includes('Últimas notícias')");
    const newsOverflow = await evaluate('document.documentElement.scrollWidth - window.innerWidth');
    expect(newsOverflow <= 1, `News horizontal overflow ${newsOverflow}px`);
    await screenshot('mobile-news');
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
