/**
 * Audit the Storybook stories with kikori (https://github.com/vivil/kikori),
 * which checks WCAG 2.2 AAA in a real browser, and fail on any new failure.
 *
 * Needs a built Storybook (`pnpm build-storybook`). Failures we already know
 * about are listed with a reason in `audit-known.json`, as the number allowed
 * per story and success criterion.
 *
 *   pnpm --filter @lily-ui/e2e run audit                   all stories
 *   pnpm --filter @lily-ui/e2e run audit forms-input       stories whose id contains the text
 *   pnpm --filter @lily-ui/e2e run audit --shard=1/4       one part, to split the work in CI
 */
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { availableParallelism } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const STORYBOOK = fileURLToPath(new URL('../../storybook/storybook-static', import.meta.url));
const KIKORI = fileURLToPath(new URL('../node_modules/kikori/dist/src/index.js', import.meta.url));
const known = JSON.parse(await readFile(new URL('../audit-known.json', import.meta.url), 'utf8'));

/** Pages about the design system itself, which show colors that text never uses. */
const SKIPPED = /^(Introduction|Foundations|Cross-framework)/;
const TIMEOUT = 120_000;

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

/** Serve the built Storybook on a free port. */
async function serve() {
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    try {
      const body = await readFile(join(STORYBOOK, normalize(pathname)));
      response.setHeader('content-type', MIME[extname(pathname)] ?? 'application/octet-stream');
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, 'localhost', resolve));
  return server;
}

/** Start kikori, an MCP server that speaks JSON-RPC over stdio. */
async function startKikori() {
  const child = spawn(process.execPath, [KIKORI, '--lang', 'en', '--states', '--no-auto-install'], {
    stdio: ['pipe', 'pipe', 'ignore'],
  });
  const waiting = new Map();
  let lastId = 0;
  createInterface({ input: child.stdout }).on('line', (line) => {
    const message = JSON.parse(line);
    waiting.get(message.id)?.(message);
  });
  const send = (message) =>
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
  const call = (method, params) =>
    new Promise((resolve, reject) => {
      const id = ++lastId;
      const timer = setTimeout(() => reject(new Error(`${method} timed out`)), TIMEOUT);
      child.once('exit', () => reject(new Error('kikori exited')));
      waiting.set(id, ({ result, error }) => {
        clearTimeout(timer);
        waiting.delete(id);
        if (error) reject(new Error(error.message));
        else resolve(result);
      });
      send({ id, method, params });
    });
  child.setMaxListeners(0);

  await call('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'lily-ui', version: '0.1.0' },
  });
  send({ method: 'notifications/initialized' });
  return { call, stop: () => child.kill() };
}

/** Every failure in one story, as `{ criterion, selector, message }`. */
async function audit(kikori, url) {
  const result = await kikori.call('tools/call', {
    name: 'audit_page',
    // Without the wait, the audit would pass on a page that hasn't rendered yet.
    arguments: { url, level: 'AAA', waitForSelector: '#storybook-root > *', waitMs: 600 },
  });
  const text = result.content[0].text;
  if (result.isError) throw new Error(text);
  return JSON.parse(text)
    .results.flatMap(({ findings }) => findings)
    .filter(({ severity }) => severity === 'fail')
    .map(({ sc, selector, message }) => ({ criterion: sc.id, selector, message }));
}

const args = process.argv.slice(2);
const [shard, shards] = (args.find((arg) => arg.startsWith('--shard='))?.slice(8) ?? '1/1')
  .split('/')
  .map(Number);
const filters = args.filter((arg) => !arg.startsWith('--'));

const index = JSON.parse(await readFile(join(STORYBOOK, 'index.json'), 'utf8'));
const stories = Object.values(index.entries).filter(
  ({ type, title }) => type === 'story' && !SKIPPED.test(title),
);
const queue = stories
  .map(({ id }) => id)
  .filter((id) => filters.length === 0 || filters.some((filter) => id.includes(filter)))
  .filter((_, i) => i % shards === shard - 1);
if (queue.length === 0) throw new Error('No stories to audit.');
const total = queue.length;

const server = await serve();
const base = `http://localhost:${server.address().port}/iframe.html?viewMode=story&id=`;
const problems = [];

async function work() {
  let kikori = await startKikori();
  for (let id = queue.shift(); id; id = queue.shift()) {
    let failures;
    for (let attempt = 1; !failures; attempt++) {
      try {
        failures = await audit(kikori, base + encodeURIComponent(id));
      } catch (error) {
        kikori.stop();
        kikori = await startKikori();
        if (attempt === 2) {
          failures = [];
          problems.push(`${id}: could not be audited. ${error.message}`);
        }
      }
    }
    const byCriterion = Map.groupBy(failures, ({ criterion }) => criterion);
    const allowed = known[id]?.allowed ?? {};
    for (const [criterion, found] of byCriterion) {
      if (found.length <= (allowed[criterion] ?? 0)) continue;
      const details = found.map(({ selector, message }) => `    ${selector}\n      ${message}`);
      problems.push(
        `${id}: ${criterion} failed ${found.length} time(s), ${allowed[criterion] ?? 0} known\n${details.join('\n')}`,
      );
    }
    for (const [criterion, count] of Object.entries(allowed)) {
      const now = byCriterion.get(criterion)?.length ?? 0;
      if (now < count)
        console.log(`${id}: ${criterion} is down to ${now}; update audit-known.json`);
    }
    console.log(`audited ${id}`);
  }
  kikori.stop();
}

await Promise.all(Array.from({ length: Math.min(availableParallelism(), total) }, work));
server.close();

if (problems.length > 0) {
  console.error(`\n${problems.join('\n\n')}\n`);
  console.error(`${problems.length} new problem(s) in ${total} stories.`);
  process.exitCode = 1;
} else {
  console.log(`No new WCAG failures in ${total} stories.`);
}
