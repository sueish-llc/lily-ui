/**
 * A UI described once and built by all three packages, so that nothing but the
 * package differs between the pages that are compared.
 */
export interface ViewNode {
  /** A component (`Button`) or a native element (`p`). */
  name: string;
  props: Props;
  children: Child[];
}
export type Child = string | ViewNode;

export type Framework = 'react' | 'vue' | 'web-components';

/**
 * Props under their React names. Each package's page translates them the way
 * docs/framework-ports.md describes. Where a package takes something else, say
 * so under its name: those entries are the list of API differences.
 */
export type Props = Record<string, unknown> & Partial<Record<Framework, Record<string, unknown>>>;

export const el = (name: string, props: Props = {}, ...children: Child[]): ViewNode => ({
  name,
  props,
  children,
});

/** Children without an element around them, for a prop or a slot. */
export const text = (value: string): ViewNode => el('', {}, value);

export const isNode = (value: unknown): value is ViewNode =>
  typeof value === 'object' && value !== null && 'name' in value && 'children' in value;

export const isComponent = (name: string) => /^[A-Z]/.test(name);

/** The children for one package, which can name its own under `children`. */
export const childrenFor = (framework: Framework, { props, children }: ViewNode) =>
  (props[framework]?.children as Child[] | undefined) ?? children;

/** The props for one package, without entries set to `undefined`. */
export function propsFor(framework: Framework, { props }: ViewNode): [string, unknown][] {
  const { react, vue, 'web-components': webComponents, ...shared } = props;
  const own = { react, vue, 'web-components': webComponents }[framework];
  return Object.entries({ ...shared, ...own }).filter(
    ([name, value]) => value !== undefined && name !== 'children',
  );
}
