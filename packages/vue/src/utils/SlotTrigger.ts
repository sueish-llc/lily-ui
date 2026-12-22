import { Comment, Fragment, Text, cloneVNode, type FunctionalComponent, type VNode } from 'vue';

/**
 * Renders the trigger that was passed as a slot (`nodes`), with the given
 * attributes on its element. ARIA such as `aria-expanded` has to be on the
 * element that takes focus; on a wrapper, screen readers don't announce it.
 */
export const SlotTrigger: FunctionalComponent<{ nodes?: VNode[] }> = ({ nodes }, { attrs }) => {
  let found = false;
  const mark = (node: VNode): VNode => {
    if (found || node.type === Comment || node.type === Text) return node;
    if (node.type === Fragment && Array.isArray(node.children)) {
      const copy = cloneVNode(node);
      copy.children = (node.children as VNode[]).map(mark);
      return copy;
    }
    found = true;
    return cloneVNode(node, attrs);
  };
  return nodes?.map(mark);
};
SlotTrigger.props = ['nodes'];
SlotTrigger.inheritAttrs = false;
