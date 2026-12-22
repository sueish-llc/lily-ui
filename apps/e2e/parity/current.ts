import { cases } from './cases';

/** The case named in the address, like `?case=Button`. */
export function currentCase() {
  const name = new URLSearchParams(location.search).get('case');
  const found = cases.find((item) => item.name === name);
  if (!found) throw new Error(`No parity case named ${name}`);

  // For the tests on phones, which cannot import the cases.
  Object.assign(window, { parityCases: cases.map((item) => item.name) });

  // The same "random" numbers with every package, for components that scatter
  // things. They start over after each scattering, as a component that gets its
  // size in two steps does it twice.
  let seed = 0;
  Math.random = () => {
    if (!seed) {
      seed = 1;
      queueMicrotask(() => (seed = 0));
    }
    return (seed = (seed * 16807) % 2147483647) / 2147483647;
  };
  return found;
}
