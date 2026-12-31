import type { WiredVariable } from '@volt/world';
import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import styles from './variable-chooser.module.css';
import { VariableSearch } from './variable-search.tsx';

export interface VariableChoice {
  readonly title: string;
  readonly variables: readonly WiredVariable[];
  readonly chosen: WiredVariable | undefined;
  readonly canChoose: (variable: WiredVariable) => boolean;
  readonly onChoose: (variable: WiredVariable | undefined) => void;
}

interface VariableListProps extends VariableChoice {
  readonly listId: string;
  readonly isBelow?: boolean;
  readonly children?: SolidElement;
}

export const VariableList = (props: VariableListProps) => {
  const [list, setList] = createSignal<HTMLElement>();
  const [isOpen, setIsOpen] = createSignal(false);
  return (
    <div
      ref={setList}
      id={props.listId}
      class={styles['list']}
      data-below={props.isBelow ? '' : undefined}
      style={{ 'position-anchor': `--${props.listId}` }}
      popover="auto"
      onToggle={(event) => setIsOpen(event.newState === 'open')}
    >
      <Show when={isOpen()}>
        {props.children}
        <VariableSearch {...props} onClose={() => list()?.hidePopover()} />
      </Show>
    </div>
  );
};
