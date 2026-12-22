/**
 * Drives the browser of an iPhone Simulator or an Android Emulator through a
 * running Appium server. Touches go through the system, like those of a finger,
 * so the browser itself decides whether they scroll the page.
 */
const SERVER = process.env.APPIUM_URL ?? 'http://127.0.0.1:4723';
const SITE = 'http://localhost:6100';

export const platform = process.env.MOBILE;
const CAPABILITIES = {
  ios: {
    platformName: 'iOS',
    browserName: 'Safari',
    'appium:automationName': 'XCUITest',
    'appium:deviceName': process.env.DEVICE ?? 'iPhone 17',
    ...(process.env.UDID && { 'appium:udid': process.env.UDID }),
    ...(process.env.WDA && {
      'appium:usePreinstalledWDA': true,
      'appium:prebuiltWDAPath': process.env.WDA,
    }),
    'appium:simulatorStartupTimeout': 300_000,
    'appium:wdaLaunchTimeout': 180_000,
    'appium:webviewConnectTimeout': 60_000,
  },
  android: {
    platformName: 'Android',
    browserName: 'Chrome',
    'appium:automationName': 'UiAutomator2',
    'appium:uiautomator2ServerInstallTimeout': 120_000,
    'goog:chromeOptions': {
      args: ['--no-first-run', '--disable-fre', '--disable-features=Translate'],
    },
  },
}[platform];
if (!CAPABILITIES) throw new Error('MOBILE must be ios or android');

async function request(method, path, body) {
  const response = await fetch(SERVER + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const { value } = await response.json();
  if (!response.ok) throw new Error(`${method} ${path}: ${value?.message ?? response.status}`);
  return value;
}

export const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** The phone may still be busy, and the driver of Chrome is downloaded on the way. */
async function start(wanted, attempts = 3) {
  try {
    return await request('POST', '/session', wanted);
  } catch (error) {
    if (attempts === 1) throw error;
    console.log(String(error));
    await sleep(10_000);
    return start(wanted, attempts - 1);
  }
}

export async function openDevice() {
  const { sessionId, capabilities } = await start({
    capabilities: { alwaysMatch: { ...CAPABILITIES, 'appium:newCommandTimeout': 300 } },
  });
  const call = (method, path, body) => request(method, `/session/${sessionId}${path}`, body);
  const web = await call('GET', '/context');

  /** Run a function in the page. The result goes through JSON, as Safari loses parts of objects. */
  const run = async (fn, ...args) =>
    JSON.parse(
      await call('POST', '/execute/sync', {
        script: `return JSON.stringify((${fn}).apply(null, arguments) ?? null)`,
        args,
      }),
    );

  /** Wait until `fn` returns something true in the page, and return it. */
  async function until(what, fn, ...args) {
    const value = await soon(10_000, fn, ...args);
    if (!value) throw new Error(`Waited 10 s: ${what}`);
    return value;
  }

  async function soon(ms, fn, ...args) {
    let value;
    for (const end = Date.now() + ms; !value && Date.now() < end; await sleep(100)) {
      value = await run(fn, ...args);
    }
    return value;
  }

  /** Wait until nothing slides in or fades any more. */
  const settle = () =>
    until('the animations have ended', () =>
      document.getAnimations().every((animation) => {
        const { iterations } = animation.effect?.getTiming() ?? {};
        return animation.playState !== 'running' || iterations === Infinity;
      }),
    );

  async function native(use) {
    await call('POST', '/context', { name: 'NATIVE_APP' });
    try {
      return await use();
    } finally {
      await call('POST', '/context', { name: web });
    }
  }

  const finger = (points, ms, hold = 0) => {
    const at = ({ x, y }, duration) => ({
      type: 'pointerMove',
      origin: 'viewport',
      x: Math.round(x),
      y: Math.round(y),
      duration,
    });
    const [first, ...rest] = points;
    return call('POST', '/actions', {
      actions: [
        {
          type: 'pointer',
          id: 'finger',
          parameters: { pointerType: 'touch' },
          actions: [
            at(first, 0),
            { type: 'pointerDown', button: 0 },
            { type: 'pause', duration: 60 },
            ...rest.map((point) => at(point, ms / rest.length)),
            { type: 'pause', duration: hold },
            { type: 'pointerUp', button: 0 },
          ],
        },
      ],
    });
  };

  /** The texts on the screen, also those of the system. */
  async function screen() {
    const source = await native(() => call('GET', '/source'));
    const texts = source.match(/(?:text|content-desc|label|package)="[^"]+"/g) ?? [];
    return [...new Set(texts)].join(' ');
  }

  /** How to get from a place in the page to one on the screen. */
  let toScreen;

  /**
   * Touch two places and ask the page where they were. A third one tells whether the
   * page moved meanwhile, as the toolbar of the browser comes and goes.
   */
  async function calibrate() {
    await run(() => {
      const cover = document.createElement('div');
      cover.id = 'calibrate';
      cover.style.cssText = 'position:fixed;inset:0;z-index:2147483647;touch-action:none';
      window.touched = [];
      cover.addEventListener('pointerdown', (e) => window.touched.push([e.clientX, e.clientY]));
      document.body.append(cover);
    });
    let spots;
    let felt;
    // A phone that has just started may be too busy for the first touches.
    for (let attempt = 0; !felt && attempt < 5; attempt += 1) {
      await run(() => {
        window.touched.length = 0;
      });
      spots = await native(async () => {
        const { width, height } = await call('GET', '/window/rect');
        const all = [
          { x: width * 0.3, y: height * 0.35 },
          { x: width * 0.7, y: height * 0.65 },
          { x: width * 0.4, y: height * 0.45 },
        ].map(({ x, y }) => ({ x: Math.round(x), y: Math.round(y) }));
        for (const spot of all) {
          await finger([spot], 0);
          await sleep(400); // Two quick touches would be a double tap.
        }
        return all;
      });
      felt = await soon(3000, () => window.touched.length === 3 && window.touched);
      if (!felt) continue;
      const [a, b, c] = felt;
      const scale = (spots[1].x - spots[0].x) / (b[0] - a[0]);
      toScreen = ({ x, y }) => ({
        x: spots[0].x + (x - a[0]) * scale,
        y: spots[0].y + (y - a[1]) * scale,
      });
      const { x, y } = toScreen({ x: c[0], y: c[1] });
      if (Math.hypot(x - spots[2].x, y - spots[2].y) > 3 * scale) felt = null;
    }
    if (!felt) {
      // Something of the system may lie on top, such as a dialog.
      throw new Error(`The page does not feel touches. On the screen: ${await screen()}`);
    }
    await run(() => document.getElementById('calibrate').remove());
  }

  return {
    capabilities,
    run,
    until,
    settle,

    /** Show an example of `parity/cases.ts` built with one of the packages. */
    async show(name, { pack = 'react', touch = true } = {}) {
      await call('POST', '/url', {
        url: `${SITE}/parity-${pack}.html?case=${encodeURIComponent(name)}`,
      });
      await until(`${name} is shown`, () => document.querySelector('#root > *') !== null);
      if (!touch) return;
      await calibrate();
      // What the page felt, for the log of a failed test.
      await run(() => {
        window.felt = [];
        for (const type of [
          'pointerdown',
          'pointerup',
          'pointercancel',
          'click',
          'scroll',
          'resize',
        ]) {
          const note = (e) => {
            const { x = 0, y = 0, target } = e;
            const what = target.className
              ? `${target.tagName}.${target.className}`
              : target.nodeName;
            window.felt.push(
              `${Math.round(e.timeStamp)} ${type} ${Math.round(x)},${Math.round(y)} ${what} ${Math.round(window.scrollY)} ${window.getSelection()}`,
            );
          };
          window.addEventListener(type, note, true);
        }
      });
    },

    /**
     * Tap once more if the browser made no click of the first one, which a busy
     * emulator does about once in 30 taps.
     */
    async tap(point) {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const before = await run(() => window.felt.length);
        await native(() => finger([toScreen(point)], 0));
        const clicked = await soon(
          2000,
          (from) => window.felt.slice(from).some((line) => line.includes(' click ')),
          before,
        );
        if (clicked) return;
        console.log('No click after a tap');
      }
    },

    /**
     * Move a finger from `from` by (dx, dy) in `ms`, and let go after `hold`. After
     * a hold the page stops where it is, rather than rolling on.
     */
    swipe: ({ x, y }, dx, dy, ms = 300, hold = 0) =>
      native(() =>
        finger(
          [0, 0.25, 0.5, 0.75, 1].map((part) => toScreen({ x: x + dx * part, y: y + dy * part })),
          ms,
          hold,
        ),
      ),

    /** The middle of an element, and its edges, as the page sees them. */
    place: (selector) =>
      until(
        `${selector} exists`,
        (wanted) => {
          const element = document.querySelector(wanted);
          if (!element) return null;
          const { left, top, right, bottom, width, height } = element.getBoundingClientRect();
          return {
            x: left + width / 2,
            y: top + height / 2,
            left,
            top,
            right,
            bottom,
            width,
            height,
          };
        },
        selector,
      ),

    turn: (orientation) => call('POST', '/orientation', { orientation }),
    picture: async () => Buffer.from(await native(() => call('GET', '/screenshot')), 'base64'),
    close: () => call('DELETE', ''),
  };
}
