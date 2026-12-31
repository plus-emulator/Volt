import { createUniqueId } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './variable-chooser.module.css';
import { type VariableChoice, VariableList } from './variable-list.tsx';

interface VariableChooserProps extends Omit<VariableChoice, 'chosen'> {
  readonly chosenId: string;
}

export const VariableChooser = (props: VariableChooserProps) => {
  const text = useWiredTexts();
  const listId = createUniqueId();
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
      <VariableList
        listId={listId}
        title={props.title}
        variables={props.variables}
        chosen={chosen()}
        canChoose={props.canChoose}
        onChoose={props.onChoose}
      />
    </>
  );
};
