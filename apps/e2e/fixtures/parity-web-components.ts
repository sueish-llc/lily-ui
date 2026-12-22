import 'temporal-polyfill/global';
import '@lily-ui/css/styles';
import '@lily-ui/web-components/define';
import { LilyToastRegion, type ToastOptions } from '@lily-ui/web-components';
import { currentCase } from '../parity/current';
import { childrenFor, isComponent, isNode, propsFor, type Child } from '../parity/view';

const kebab = (name: string) => name.replace(/(?!^)[A-Z]/g, '-$&').toLowerCase();

function japanese(): HTMLElement {
  const provider = document.createElement('lily-locale-provider');
  provider.setAttribute('locale', 'ja');
  return provider;
}

/** Toasts are shown by a call, not by an attribute. */
function toasts(props: Record<string, unknown>): Node {
  const region = new LilyToastRegion();
  region.setAttribute('placement', props.placement as string);
  queueMicrotask(() => (props.toasts as ToastOptions[]).forEach((options) => region.add(options)));
  const provider = japanese();
  provider.append(region);
  document.body.append(provider); // Where toast() puts it.
  return document.createTextNode('');
}

function build(child: Child): Node {
  if (typeof child === 'string') return document.createTextNode(child);
  if (child.name === 'Toasts') return toasts(child.props);
  const custom = isComponent(child.name);
  const tag = custom ? `lily-${kebab(child.name)}` : child.name;
  if (custom && !customElements.get(tag)) throw new Error(`@lily-ui/web-components has no ${tag}`);
  const element = document.createElement(tag);
  for (const [name, value] of propsFor('web-components', child)) {
    if (typeof value === 'function') continue; // Events, not attributes.
    if (isNode(value)) {
      const node = build(value) as Element;
      node.setAttribute('slot', kebab(name));
      element.append(node);
      continue;
    }
    const bare = /^default[A-Z]/.test(name) ? name.slice(7) : name;
    const attribute = custom ? kebab(bare) : name === 'className' ? 'class' : name;
    const isData = typeof value === 'object' && value !== null && !('toJSON' in value);
    element.setAttribute(
      attribute,
      value === true ? '' : isData ? JSON.stringify(value) : String(value),
    );
  }
  element.append(...childrenFor('web-components', child).map(build));
  return element;
}

const provider = japanese();
document.getElementById('root')!.append(provider);
for (const node of currentCase().view) {
  const block = document.createElement('div');
  block.style.marginBlock = '12px';
  block.append(build(node));
  provider.append(block);
}
