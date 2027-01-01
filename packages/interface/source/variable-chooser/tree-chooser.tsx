import { createMemo, createSignal, createUniqueId, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { growTree, type Named } from './name-tree.ts';
import { TreeNodes } from './tree-nodes.tsx';
import styles from './variable-chooser.module.css';

interface TreeChooserProps {
  readonly title: string;
  readonly emptyText: string;
  readonly items: readonly Named[];
  readonly chosenName: string;
  readonly onChoose: (name: string) => void;
}

const ROW_HEIGHT = 22;
const canChoose = (): boolean => true;

export const TreeChooser = (props: TreeChooserProps) => {
  const listId = createUniqueId();
  const [list, setList] = createSignal<HTMLElement>();
  const [isOpen, setIsOpen] = createSignal(false);
  const nodes = createMemo(() => growTree(props.items));
  const chosen = () => props.items.find(({ name }) => name === props.chosenName);
  const shownName = () => chosen()?.name.replaceAll('.', ' > ') ?? (props.chosenName || props.emptyText);
  return (
    <>
      <button
        class={styles['opener']}
        type="button"
        popovertarget={listId}
        aria-label={`${props.title} ${shownName()}`}
        disabled={props.items.length === 0}
        style={{ 'anchor-name': `--${listId}` }}
      >
        <span class={styles['name']}>{shownName()}</span>
        <ArtIcon name="chooser-down" title="▾" />
      </button>
      <div
        ref={setList}
        id={listId}
        class={[styles['list'], styles['tree']]}
        style={{ 'position-anchor': `--${listId}` }}
        popover="auto"
        onToggle={(event) => setIsOpen(event.newState === 'open')}
      >
        <Show when={isOpen()}>
          <TreeNodes
            nodes={nodes()}
            rowHeight={ROW_HEIGHT}
            chosen={chosen()}
            canChoose={canChoose}
            onChoose={({ name }) => {
              props.onChoose(name);
              list()?.hidePopover();
            }}
          />
        </Show>
      </div>
    </>
  );
};
