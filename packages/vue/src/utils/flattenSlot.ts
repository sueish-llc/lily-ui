import { Comment, Fragment, type VNode } from 'vue';

/** The elements of a slot, without the fragments of `v-for` and without blanks. */
export function flattenSlot(nodes: VNode[]): VNode[] {
  return nodes.flatMap((node) => {
    if (node.type === Fragment) return flattenSlot(node.children as VNode[]);
    const blank = typeof node.children === 'string' && !node.children.trim();
    return node.type === Comment || (typeof node.type === 'symbol' && blank) ? [] : [node];
  });
}
