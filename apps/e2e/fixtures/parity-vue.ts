import 'temporal-polyfill/global';
import '@lily-ui/css/styles';
import { createApp, defineComponent, h, onMounted, type Component, type VNode } from 'vue';
import * as lily from '@lily-ui/vue';
import { currentCase } from '../parity/current';
import { childrenFor, isComponent, isNode, propsFor, type Child } from '../parity/view';

/** Toasts are shown by a call, not by an element. */
const ShowToasts = defineComponent({
  props: { toasts: { type: Array<lily.ToastOptions>, required: true } },
  setup(props) {
    const { toast } = lily.useToast();
    onMounted(() => props.toasts.forEach((options) => toast(options)));
    return () => null;
  },
});
const Toasts = (props: { toasts: lily.ToastOptions[]; placement: lily.ToastPlacement }) =>
  h(lily.ToastProvider, { placement: props.placement }, () =>
    h(ShowToasts, { toasts: props.toasts }),
  );
Toasts.props = ['toasts', 'placement'];
const components = { ...lily, Toasts } as unknown as Record<string, Component>;

const decapitalize = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

function build(child: Child): VNode | string {
  if (typeof child === 'string') return child;
  const nodes = childrenFor('vue', child);
  const children = () => nodes.map(build);
  if (!isComponent(child.name)) {
    const props = propsFor('vue', child).map(([name, value]) => [
      name === 'className' ? 'class' : name,
      value,
    ]);
    return h(child.name, Object.fromEntries(props), children());
  }

  const component = components[child.name];
  if (!component) throw new Error(`@lily-ui/vue has no ${child.name}`);
  const declared = 'props' in component ? Object.keys(component.props ?? {}) : [];
  const props: Record<string, unknown> = {};
  const slots: Record<string, () => unknown> = {};
  if (nodes.length) slots.default = children;
  for (const [name, value] of propsFor('vue', child)) {
    if (isNode(value)) {
      slots[name] = () => (value.name ? build(value) : value.children);
      continue;
    }
    // A controlled or a default value is the component's `v-model`.
    const model = /^default[A-Z]/.test(name) ? decapitalize(name.slice(7)) : name;
    const target = declared.includes(model)
      ? model
      : ['value', 'checked', 'pressed'].includes(model) && declared.includes('modelValue')
        ? 'modelValue'
        : name;
    props[target === 'className' ? 'class' : target] = value;
  }
  return h(component, props, slots);
}

createApp({
  render: () =>
    h(lily.ThemeProvider, null, () =>
      h(lily.LocaleProvider, { locale: 'ja' }, () =>
        currentCase().view.map((node) => h('div', { style: { marginBlock: '12px' } }, [build(node)])),
      ),
    ),
}).mount('#root');
