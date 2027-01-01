export interface Named {
  readonly name: string;
}

export interface TreeNode<Item> extends Named {
  readonly item: Item | undefined;
  readonly children: readonly TreeNode<Item>[];
}

interface Entry<Item> {
  readonly item: Item;
  readonly parts: readonly string[];
}

const MOST_PARTS = 20;

const splitName = (name: string): readonly string[] => {
  const parts = name.split('.');
  const last = MOST_PARTS - 1;
  return parts.length > MOST_PARTS ? [...parts.slice(0, last), parts.slice(last).join('.')] : parts;
};

const growBranch = <Item>(entries: readonly Entry<Item>[], depth: number): readonly TreeNode<Item>[] =>
  [...Map.groupBy(entries, ({ parts }) => parts[depth] ?? '')].map(([name, members]) => ({
    name,
    item: members.find(({ parts }) => parts.length === depth + 1)?.item,
    children: growBranch(
      members.filter(({ parts }) => parts.length > depth + 1),
      depth + 1,
    ),
  }));

const findOnlyItem = <Item>({ children, item }: TreeNode<Item>): Item | undefined => {
  const [child] = children;
  if (!child) return item;
  return children.length === 1 && !item ? findOnlyItem(child) : undefined;
};

export const growTree = <Item extends Named>(items: readonly Item[]): readonly TreeNode<Item>[] =>
  growBranch(
    items.map((item) => ({ item, parts: splitName(item.name) })),
    0,
  );

export const growShortTree = <Item extends Named>(items: readonly Item[]): readonly TreeNode<Item>[] =>
  growTree(items).map((node) => {
    const item = findOnlyItem(node);
    return item ? { name: item.name, item, children: [] } : node;
  });

export const canReach = <Item>(node: TreeNode<Item>, canChoose: (item: Item) => boolean): boolean =>
  (node.item !== undefined && canChoose(node.item)) || node.children.some((child) => canReach(child, canChoose));
