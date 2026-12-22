import { cases } from './cases';

/** The case named in the address, like `?case=Button`. */
export function currentCase() {
  const name = new URLSearchParams(location.search).get('case');
  const found = cases.find((item) => item.name === name);
  if (!found) throw new Error(`No parity case named ${name}`);

  // The same "random" numbers with every package, for components that scatter things.
  let seed = 1;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return found;
}
