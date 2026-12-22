import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { after, afterEach, before, test } from 'node:test';
import { openDevice, platform, sleep } from './device.mjs';

/**
 * What only shows on a phone: fingers that both move a component and scroll the
 * page, the on-screen keyboard, narrow screens and the cutout of the screen.
 */
const PACKAGES = ['react', 'vue', 'web-components'];
const PICTURES = new URL('../test-results/mobile/', import.meta.url);

let device;
before(async () => {
  device = await openDevice();
  console.log(platform, await device.run(() => navigator.userAgent));
});
after(() => device?.close());
afterEach(async (t) => {
  if (t.passed !== false || !device) return;
  console.log(t.name, await device.run(() => window.felt?.join('\n')).catch(String));
  mkdirSync(PICTURES, { recursive: true });
  const name = `${platform}-${t.name.replace(/[^\w]+/g, '-')}.png`;
  await device
    .picture()
    .then((image) => writeFileSync(new URL(name, PICTURES), image), console.error);
});

/** Room to scroll below the example. */
const makeLong = () =>
  device.run(() => {
    document.body.style.paddingBottom = '200vh';
  });
const scrolled = () => device.run(() => Math.round(window.scrollY));

for (const pack of PACKAGES) {
  test(`CardFan (${pack}): a sideways swipe throws the card`, async () => {
    await device.show('CardFan', { pack });
    const front = '.lily-card-fan__card[data-position="0"]';
    const text = (selector) => document.querySelector(selector).textContent.trim();
    assert.equal(await device.run(text, front), '軽い');
    await device.swipe(await device.place(front), -150, 10);
    await device.until(
      'the next card is in front',
      (selector) => document.querySelector(selector).textContent.trim() === '標準',
      front,
    );
  });

  test(`CardTable (${pack}): a card follows the finger`, async () => {
    await device.show('CardTable', { pack });
    await sleep(3000); // The cards are dealt first.
    const card = '.lily-card-table__card:last-child';
    const from = await device.place(card);
    const list = await device.place('.lily-card-table__list');
    const way = from.x > list.x ? -90 : 90;
    await device.swipe(from, way, 0, 600);
    await sleep(2500);
    const moved = (await device.place(card)).x - from.x;
    assert.ok(moved * Math.sign(way) > 20, `moved ${moved}px`);
  });
}

for (const [name, target] of [
  ['CardFan', '.lily-card-fan__card[data-position="0"]'],
  ['CardTable', '.lily-card-table__card:last-child'],
  ['FlipCard', '.lily-flip-card'],
  ['PetalCover', '.lily-petal-cover__stage'],
  ['BeforeAfter', '.lily-before-after'],
  ['BloomSlider', '.lily-bloom-slider'],
  ['Marquee', '.lily-marquee'],
]) {
  test(`${name}: an upward swipe that starts on it scrolls the page`, async (t) => {
    await device.show(name);
    await makeLong();
    await sleep(500);
    await device.swipe(await device.place(target), 0, -160, 300, 200);
    // Less than the finger moved, as it first hides the toolbar of the browser.
    await device.until('the page has scrolled', () => window.scrollY > 20);
    await sleep(500);
    t.diagnostic(`scrolled ${await scrolled()}px`);
  });
}

test('FlipCard: turns with a swipe and with a tap', async () => {
  await device.show('FlipCard');
  const pressed = (wanted) =>
    document.querySelector('.lily-flip-card [aria-pressed]')?.getAttribute('aria-pressed') ===
    wanted;
  const card = await device.place('.lily-flip-card');
  await device.swipe(card, card.width * 0.4, 0);
  await device.until('the back is shown', pressed, 'true');
  await sleep(800);
  await device.tap({ x: card.left + 60, y: card.top + 20 });
  await device.until('the front is shown', pressed, 'false');
});

test('PROBE', { skip: platform !== 'android' }, async () => {
  for (let k = 0; k < 16; k += 1) {
    await device.show('FlipCard');
    const card = await device.place('.lily-flip-card');
    const swiped = k % 4 < 2;
    if (swiped) await device.swipe(card, card.width * 0.4, 0);
    await sleep(k < 8 ? 800 : 3000);
    const [x, y] = k % 2 ? [60, 20] : [card.width / 2, card.height / 2];
    await device.tap({ x: card.left + x, y: card.top + y });
    await sleep(1500);
    console.log(
      'PROBE',
      swiped,
      k < 8 ? 800 : 3000,
      x === 60 ? 'text' : 'gap',
      await device.run(() =>
        window.felt.map((line) => line.split(' ').slice(0, 4).join(' ')).join(' | '),
      ),
    );
  }
});

test('BeforeAfter: the edge follows the finger', async () => {
  await device.show('BeforeAfter');
  const box = await device.place('.lily-before-after');
  await device.swipe({ x: box.left + box.width * 0.3, y: box.y }, box.width * 0.4, 0, 600);
  // The page may be a few frames behind the finger.
  await device.until('the edge is at 70%', () => {
    const { style } = document.querySelector('.lily-before-after');
    return Math.abs(parseFloat(style.getPropertyValue('--lily-before-after-place')) - 70) < 8;
  });
});

test('PetalCover: a finger sweeps petals away', async () => {
  await device.show('PetalCover');
  const box = await device.place('.lily-petal-cover__stage');
  await device.swipe({ x: box.left + 40, y: box.y }, box.width - 80, 0, 600);
  await device.until('petals have moved', () =>
    /touched|revealed/.test(document.querySelector('.lily-petal-cover').dataset.state),
  );
});

test('Modal: the field and the buttons stay in view above the keyboard', async () => {
  await device.show('Modal/form');
  const before = await device.run(() => window.visualViewport.height);
  await device.tap(await device.place('.lily-modal input'));
  await device.until(
    'the keyboard is shown',
    (height) =>
      document.activeElement?.matches('input') && window.visualViewport.height < height - 100,
    before,
  );
  await sleep(1000);
  const { scale, field } = await device.run(() => {
    const { offsetTop, height, scale } = window.visualViewport;
    const { top, bottom } = document.activeElement.getBoundingClientRect();
    return { scale, field: { above: top - offsetTop, below: offsetTop + height - bottom } };
  });
  assert.ok(Math.abs(scale - 1) < 0.02, `the page is zoomed to ${scale}`);
  assert.ok(field.above >= 0 && field.below >= 0, `the field is cut off: ${JSON.stringify(field)}`);
});

test('Modal: a long one fits on the screen, with its header and footer', async () => {
  await device.show('Modal/form', { touch: false });
  await device.run(() => {
    const body = document.querySelector('.lily-modal__body');
    body.append(Object.assign(document.createElement('div'), { style: 'height: 2000px' }));
  });
  await device.until('it has opened', () =>
    document.getAnimations().every(({ playState }) => playState === 'finished'),
  );
  const cut = await device.run(() => {
    const { top, bottom } = document.querySelector('.lily-modal').getBoundingClientRect();
    return { top, bottom: window.visualViewport.height - bottom };
  });
  assert.ok(cut.top >= 0 && cut.bottom >= 0, `outside of the screen: ${JSON.stringify(cut)}`);
});

test('no example is wider than the screen, and no field makes iOS zoom in', async () => {
  await device.show('Button', { touch: false });
  const names = await device.run(() => window.parityCases);
  assert.ok(names.length > 100);
  const problems = [];
  // Several in frames at once, as opening a page takes a phone a second or two.
  for (let first = 0; first < names.length; first += 6) {
    const some = names.slice(first, first + 6);
    await device.run((names) => {
      document.body.style.margin = '0';
      document.body.replaceChildren(
        ...names.map((name) => {
          const frame = document.createElement('iframe');
          frame.title = name;
          frame.style.cssText = 'display:block;border:0;width:100%;height:600px';
          frame.src = `?case=${encodeURIComponent(name)}`;
          return frame;
        }),
      );
    }, some);
    await device.until(`the examples ${some} are shown`, () =>
      [...document.querySelectorAll('iframe')].every(
        ({ contentDocument: page }) =>
          page?.readyState === 'complete' && page.querySelector('#root > *'),
      ),
    );
    problems.push(
      ...(await device.run(
        (ios) =>
          [...document.querySelectorAll('iframe')].flatMap(
            ({ title, contentDocument, contentWindow }) => {
              const { scrollWidth, clientWidth } = contentDocument.documentElement;
              const found =
                scrollWidth > clientWidth + 1
                  ? [`${title}: ${scrollWidth - clientWidth}px too wide`]
                  : [];
              // Safari zooms in on a field with text smaller than 16px, and stays there.
              const typed =
                'input:not([type=checkbox], [type=radio], [type=range], [type=file], [type=color], [type=hidden]), select, textarea';
              for (const el of ios ? contentDocument.querySelectorAll(typed) : []) {
                const { fontSize } = contentWindow.getComputedStyle(el);
                if (parseFloat(fontSize) < 16)
                  found.push(`${title}: ${el.className} has ${fontSize}`);
              }
              return found;
            },
          ),
        platform === 'ios',
      )),
    );
  }
  assert.deepEqual(problems, []);
});

test(
  'fixed parts keep clear of the cutout and the home indicator',
  { skip: platform !== 'ios' },
  async (t) => {
    await device.turn('LANDSCAPE');
    t.after(() => device.turn('PORTRAIT'));
    const hidden = [];
    for (const [name, inner] of [
      ['FloatButton', '.lily-float-button'],
      ['FloatButton/group', '.lily-float-button-group'],
      ['Toast', '.lily-toast'],
      ['Drawer', '.lily-drawer__title, .lily-drawer p'],
      ['Offcanvas', '.lily-offcanvas__title, .lily-offcanvas p'],
      ['Offcanvas/start', '.lily-offcanvas__title, .lily-offcanvas p'],
      ['Offcanvas/bottom', '.lily-offcanvas__title, .lily-offcanvas p'],
    ]) {
      await device.show(name, { touch: false });
      await device.run(() => {
        document.querySelector('meta[name=viewport]').content =
          'width=device-width, viewport-fit=cover';
        const probe = document.createElement('div');
        probe.id = 'probe';
        probe.style.cssText =
          'position:fixed;visibility:hidden;inset:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
        document.body.append(probe);
      });
      await sleep(500);
      hidden.push(
        ...(await device.run(
          (name, inner) => {
            const safe = document.getElementById('probe').getBoundingClientRect();
            if (safe.left < 1) return [`${name}: no cutout on this device`];
            const parts = [...document.querySelectorAll(inner)];
            if (!parts.length) return [`${name}: nothing matches ${inner}`];
            return parts.flatMap((el) => {
              const box = el.getBoundingClientRect();
              const over = [
                safe.left - box.left,
                box.right - safe.right,
                safe.top - box.top,
                box.bottom - safe.bottom,
              ];
              return Math.max(...over) > 1
                ? [`${name} ${el.className}: ${over.map(Math.round)}`]
                : [];
            });
          },
          name,
          inner,
        )),
      );
    }
    assert.deepEqual(hidden, []);
  },
);
