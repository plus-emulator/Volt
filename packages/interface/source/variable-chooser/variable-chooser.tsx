import type { WiredVariable } from '@volt/world';
import { createSignal, createUniqueId, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './variable-chooser.module.css';
import { VariableSearch } from './variable-search.tsx';

interface VariableChooserProps {
  readonly title: string;
  readonly variables: readonly WiredVariable[];
  readonly chosenId: string;
  readonly canChoose: (variable: WiredVariable) => boolean;
  readonly onChoose: (variable: WiredVariable | undefined) => void;
}

export const VariableChooser = (props: VariableChooserProps) => {
  const text = useWiredTexts();
  const listId = createUniqueId();
  const [list, setList] = createSignal<HTMLElement>();
  const [isOpen, setIsOpen] = createSignal(false);
  const chosen = () => props.variables.find(({ id }) => id === props.chosenId);
  return (
    <>
      <button
        class={styles['opener']}
        type="button"
        popovertarget={listId}
        aria-label={`${props.title} ${chosen()?.name ?? ''}`}
        data-empty={chosen() ? undefined : ''}
        style={{ 'anchor-name': `--${listId}` }}
      >
        <span class={styles['name']}>{chosen()?.name ?? text('wiredfurni.variable_picker.search')}</span>
        <ArtIcon name="chooser-down" title="▾" />
      </button>
      <div
        ref={setList}
        id={listId}
        class={styles['list']}
        style={{ 'position-anchor': `--${listId}` }}
        popover="auto"
        onToggle={(event) => setIsOpen(event.newState === 'open')}
      >
        <Show when={isOpen()}>
          <VariableSearch
            title={props.title}
            variables={props.variables}
            chosen={chosen()}
            canChoose={props.canChoose}
            onChoose={props.onChoose}
            onClose={() => list()?.hidePopover()}
          />
        </Show>
      </div>
    </>
  );
};
