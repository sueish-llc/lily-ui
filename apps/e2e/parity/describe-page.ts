/**
 * Describes the page as text, one element per line, leaving out what may differ
 * between the packages without anyone noticing: generated ids, the elements that
 * hold a web component, and whether a value is set as an attribute or a property.
 *
 * Runs inside the page, so it can't use anything from outside the function.
 */
export function describePage(): { dom: string[]; focus: string | null } {
  const ids = new Map<string, string>();
  const REFERENCES = ['id', 'for', 'href', 'name', 'list', 'data-lily-theme-override'];
  const LIVE = ['value', 'checked', 'selected', 'open'];
  const anonymous = (id: string) => {
    if (!ids.has(id)) ids.set(id, `id${ids.size + 1}`);
    return ids.get(id)!;
  };
  /** Every id that something on the page points to. */
  const used = new Set(
    [...document.querySelectorAll('*')].flatMap((element) =>
      element
        .getAttributeNames()
        .filter((name) => name.startsWith('aria-') || ['for', 'href', 'list'].includes(name))
        .flatMap((name) => element.getAttribute(name)!.replace(/^#/, '').split(/\s+/)),
    ),
  );
  const lines: string[] = [];
  let focus: string | null = null;

  /** The box-less elements around a web component, or around an SVG it parsed. */
  const isHost = (element: Element) =>
    getComputedStyle(element).display === 'contents' &&
    (element.localName.startsWith('lily-') || element.getAttributeNames().join() === 'style');

  const attributes = (element: Element) => {
    const found: string[] = [];
    for (const name of element.getAttributeNames().sort()) {
      const value = element.getAttribute(name)!;
      if (LIVE.includes(name) || name.startsWith('data-v-') || name === 'slot') continue;
      if (name === 'id' && !used.has(value)) continue;
      if (name === 'placeholder' && element.localName === 'select') continue; // Has no effect.
      if (name === 'aria-hidden' && value === 'false') continue; // Same as leaving it out.
      if (name === 'class') {
        const classes = [...element.classList].sort().join(' ');
        if (classes) found.push(`class="${classes}"`);
      } else if (name === 'style') {
        const style = (element as HTMLElement).style;
        const css = [...style].sort().map((key) => `${key}: ${style.getPropertyValue(key)}`);
        if (css.length) found.push(`style="${css.join('; ')}"`);
      } else if (name === 'href' && !value.startsWith('#')) {
        found.push(`href="${value}"`);
      } else if (REFERENCES.includes(name)) {
        found.push(`${name}="${value.replace(/[^#]+/, anonymous)}"`);
      } else if (/^aria-(labelledby|describedby|controls|owns|activedescendant)$/.test(name)) {
        found.push(`${name}="${value.split(/\s+/).map(anonymous).join(' ')}"`);
      } else {
        found.push(value === '' ? name : `${name}="${value}"`);
      }
    }
    for (const name of ['value', 'checked', 'indeterminate', 'selectedIndex'] as const) {
      const value = (element as unknown as Record<string, unknown>)[name];
      if (element.localName === 'button' || element.localName === 'li') continue;
      if (value !== undefined && value !== false && value !== '') found.push(`.${name}=${value}`);
    }
    return found.sort();
  };

  const walk = (parent: Element, depth: number) => {
    let text = '';
    const flush = () => {
      const trimmed = text.replace(/\s+/g, ' ').trim();
      if (trimmed) lines.push(`${'  '.repeat(depth)}"${trimmed}"`);
      text = '';
    };
    const visit = (node: Node) => {
      if (node instanceof Text) text += node.data;
      if (!(node instanceof Element) || ['script', 'style'].includes(node.localName)) return;
      if (isHost(node)) {
        node.childNodes.forEach(visit);
        return;
      }
      flush();
      const line = [`<${node.localName}`, ...attributes(node)].join(' ') + '>';
      if (node === document.activeElement && node !== document.body) {
        focus = `${lines.length}: ${line}`;
      }
      lines.push('  '.repeat(depth) + line);
      walk(node, depth + 1);
    };
    parent.childNodes.forEach(visit);
    flush();
  };
  walk(document.body, 0);
  return { dom: lines, focus };
}
