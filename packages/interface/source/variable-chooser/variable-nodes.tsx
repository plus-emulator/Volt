import type { WiredVariable } from '@volt/world';
import { createSignal, createUniqueId, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import scrollStyles from '../flat-scrollbar/flat-scrollbar.module.css';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './variable-chooser.module.css';
import { canReach, type VariableNode } from './variable-tree.ts';

interface NodeChoice {
  readonly canChoose: (variable: WiredVariable) => boolean;
  readonly onChoose: (variable: WiredVariable) => void;
}

interface VariableNodesProps extends NodeChoice {
  readonly nodes: readonly VariableNode[];
}

interface NodeRowProps extends NodeChoice {
  readonly node: VariableNode;
  readonly isStriped: boolean;
  readonly isOpen: boolean;
  readonly anchor: string;
  readonly onEnter: () => void;
}

const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 20;
const LONGEST_LIST = 300;

const NodeRow = (props: NodeRowProps) => {
  const text = useWiredTexts();
  const ownVariable = () => {
    const { variable } = props.node;
    return variable && props.canChoose(variable) ? variable : undefined;
  };
  const isUseless = () => !canReach(props.node, props.canChoose);
  const hint = (): string => {
    if (isUseless()) return text('wiredfurni.variable_picker.tooltip_disabled');
    return ownVariable() ? '' : text('wiredfurni.variable_picker.tooltip_not_selectable');
  };
  return (
    <button
      class={styles['node']}
      type="button"
      title={hint()}
      aria-disabled={ownVariable() ? undefined : 'true'}
      aria-expanded={props.node.children.length > 0 ? (props.isOpen ? 'true' : 'false') : undefined}
      data-striped={props.isStriped ? '' : undefined}
      data-useless={isUseless() ? '' : undefined}
      style={{ 'anchor-name': props.isOpen ? props.anchor : 'none' }}
      onPointerEnter={() => props.onEnter()}
      onFocus={() => props.onEnter()}
      onClick={() => {
        const variable = ownVariable();
        if (variable) props.onChoose(variable);
      }}
    >
      <span class={styles['name']}>{props.node.name}</span>
      <Show when={props.node.children.length > 0}>
        <ArtIcon name="chooser-branch" title="▸" />
      </Show>
    </button>
  );
};

export const VariableNodes = (props: VariableNodesProps) => {
  const anchor = `--${createUniqueId()}`;
  const [openName, setOpenName] = createSignal<string>();
  const openNode = () => props.nodes.find(({ children, name }) => children.length > 0 && name === openName());
  const height = () => props.nodes.length * ROW_HEIGHT;
  return (
    <>
      <div
        class={[styles['nodes'], scrollStyles['flat']]}
        style={{ 'block-size': `${Math.min(height(), LONGEST_LIST)}px` }}
      >
        <VirtualGrid entries={props.nodes} cellHeight={ROW_HEIGHT}>
          {(node, position) => (
            <NodeRow
              node={node()}
              isStriped={position % 2 === 1}
              isOpen={node() === openNode()}
              anchor={anchor}
              canChoose={props.canChoose}
              onEnter={() => setOpenName(node().name)}
              onChoose={props.onChoose}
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
            <VariableNodes nodes={node().children} canChoose={props.canChoose} onChoose={props.onChoose} />
          </div>
        )}
      </Show>
    </>
  );
};
