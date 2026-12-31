import { onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { isComposing } from '../is-composing.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './variable-chooser.module.css';

interface SearchFieldProps {
  readonly title: string;
  readonly words: string;
  readonly onField: (field: HTMLInputElement) => void;
  readonly onInput: (words: string) => void;
  readonly onEnter: () => void;
  readonly onLeave: () => void;
  readonly onClear: () => void;
}

const LONGEST_NAME = 60;

export const SearchField = (props: SearchFieldProps) => {
  const text = useWiredTexts();
  let field: HTMLInputElement | undefined;
  onSettled(() => {
    field?.select();
  });
  return (
    <div class={styles['search']}>
      <input
        ref={(element) => {
          field = element;
          props.onField(element);
        }}
        type="text"
        aria-label={props.title}
        placeholder={text('wiredfurni.variable_picker.search')}
        autocomplete="off"
        maxlength={LONGEST_NAME}
        value={props.words}
        onInput={(event) => props.onInput(event.currentTarget.value)}
        onChange={() => props.onLeave()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !isComposing(event)) props.onEnter();
        }}
      />
      <Show when={props.words !== ''}>
        <button class={styles['clear']} type="button" aria-label="Clear" onClick={() => props.onClear()}>
          <ArtIcon name="chooser-clear" title="×" />
        </button>
      </Show>
    </div>
  );
};
