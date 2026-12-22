import { afterAll, beforeAll } from 'vitest';

/**
 * jsdom does no layout, so `offsetParent` is always null and focus-trap code
 * sees every element as hidden. Report connected elements as laid out instead.
 */
export function mockLayout(): void {
  const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetParent')!;
  beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, 'offsetParent', {
      configurable: true,
      get(this: HTMLElement) {
        return this.closest('[hidden]') ? null : this.parentElement;
      },
    });
  });
  afterAll(() => {
    Object.defineProperty(HTMLElement.prototype, 'offsetParent', original);
  });
}
