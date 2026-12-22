import 'temporal-polyfill/global';
import '@lily-ui/css/styles';
import { createElement, Fragment, useEffect, type ElementType, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import * as lily from '@lily-ui/react';
import { currentCase } from '../parity/current';
import { childrenFor, isComponent, isNode, propsFor, type Child } from '../parity/view';

/** Toasts are shown by a call, not by an element. */
function ShowToasts({ toasts }: { toasts: lily.ToastOptions[] }) {
  const { toast } = lily.useToast();
  useEffect(() => toasts.forEach((options) => toast(options)), [toast, toasts]);
  return null;
}
const Toasts = ({ toasts, ...props }: { toasts: lily.ToastOptions[] }) => (
  <lily.ToastProvider {...props}>
    <ShowToasts toasts={toasts} />
  </lily.ToastProvider>
);
const components = {
  ...lily,
  Toasts,
  CardHeader: lily.Card.Header,
  CardBody: lily.Card.Body,
  CardFooter: lily.Card.Footer,
  CardTitle: lily.Card.Title,
  ListGroupItem: lily.ListGroup.Item,
  InputGroupAddon: lily.InputGroup.Addon,
} as unknown as Record<string, ElementType>;

function build(child: Child): ReactNode {
  if (typeof child === 'string') return child;
  const type = isComponent(child.name) ? components[child.name] : child.name || Fragment;
  if (!type) throw new Error(`@lily-ui/react has no ${child.name}`);
  const props = propsFor('react', child).map(([name, value]) => [
    name,
    isNode(value) ? build(value) : value,
  ]);
  return createElement(type, Object.fromEntries(props), ...childrenFor('react', child).map(build));
}

createRoot(document.getElementById('root')!).render(
  <lily.ThemeProvider>
    <lily.LocaleProvider locale="ja">
      {currentCase().view.map((node, index) => (
        <div key={index} style={{ marginBlock: 12 }}>
          {build(node)}
        </div>
      ))}
    </lily.LocaleProvider>
  </lily.ThemeProvider>,
);
