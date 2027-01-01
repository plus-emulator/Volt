import { createSignal, createUniqueId, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import scrollStyles from '../flat-scrollbar/flat-scrollbar.module.css';
import { IS_TOUCH } from '../is-phone.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './variable-chooser.module.css';
import { canReach, type Named, type TreeNode } from './name-tree.ts';

interface NodeChoice<Item> {
  readonly chosen?: Item | undefined;
  readonly hint?: (node: TreeNode<Item>) => string;
  readonly canChoose: (item: Item) => boolean;
  readonly onChoose: (item: Item) => void;
}

interface TreeNodesProps<Item> extends NodeChoice<Item> {
  readonly nodes: readonly TreeNode<Item>[];
  readonly rowHeight?: number;
}

interface NodeRowProps<Item> extends NodeChoice<Item> {
  readonly node: TreeNode<Item>;
  readonly isStriped: boolean;
  readonly isEntered: boolean;
  readonly isOpen: boolean;
  readonly anchor: string;
  readonly onEnter: () => void;
}

const TOUCH_HEIGHT = IS_TOUCH ? 44 : 0;
const USUAL_HEIGHT = 20;
const LONGEST_LIST = 300;

const markWhen = (isMarked: boolean | undefined): '' | undefined => (isMarked ? '' : undefined);

const NodeRow = <Item extends Named>(props: NodeRowProps<Item>) => {
  const ownItem = () => {
    const { item } = props.node;
    return item && props.canChoose(item) ? item : undefined;
  };
  const isChosen = () => props.chosen !== undefined && props.node.item === props.chosen;
  const openState = () => (props.isOpen ? 'true' : 'false');
  return (
    <button
      class={styles['node']}
      type="button"
      title={props.hint?.(props.node)}
      aria-disabled={ownItem() ? undefined : 'true'}
      aria-expanded={props.node.children.length > 0 ? openState() : undefined}
      data-striped={markWhen(props.isStriped)}
      data-useless={markWhen(!canReach(props.node, props.canChoose))}
      data-entered={markWhen(props.isEntered)}
      data-chosen={markWhen(isChosen())}
      style={{ 'anchor-name': props.isOpen ? props.anchor : 'none' }}
      onPointerEnter={() => props.onEnter()}
      onFocus={() => props.onEnter()}
      onClick={() => {
        const item = ownItem();
        if (item) props.onChoose(item);
      }}
    >
      <span class={styles['name']}>{props.node.name}</span>
      <Show when={props.node.children.length > 0}>
        <ArtIcon name="chooser-branch" title="▸" />
      </Show>
    </button>
  );
};

export const TreeNodes = <Item extends Named>(props: TreeNodesProps<Item>) => {
  const anchor = `--${createUniqueId()}`;
  const [enteredName, setEnteredName] = createSignal<string>();
  const openNode = () => props.nodes.find(({ children, name }) => children.length > 0 && name === enteredName());
  const rowHeight = () => Math.max(props.rowHeight ?? USUAL_HEIGHT, TOUCH_HEIGHT);
  const height = () => props.nodes.length * rowHeight();
  return (
    <>
      <div
        class={[styles['nodes'], scrollStyles['flat']]}
        style={{ 'block-size': `${Math.min(height(), LONGEST_LIST)}px` }}
      >
        <VirtualGrid entries={props.nodes} cellHeight={rowHeight()}>
          {(node, position) => (
            <NodeRow
              {...props}
              node={node()}
              isStriped={position % 2 === 1}
              isEntered={node().name === enteredName()}
              isOpen={node() === openNode()}
              anchor={anchor}
              onEnter={() => setEnteredName(node().name)}
            />
          )}
        </VirtualGrid>
      </div>
      <Show when={openNode()}>
        {(node) => (
          <div
            class={styles['branch']}
            data-beside-bar={height() > LONGEST_LIST ? '' : undefined}
            style={{ 'position-anchor': anchor }}
          >
            <TreeNodes {...props} nodes={node().children} />
          </div>
        )}
      </Show>
    </>
  );
};
