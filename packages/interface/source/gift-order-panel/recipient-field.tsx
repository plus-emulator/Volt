import type { Friends } from '@volt/world';
import { For, Show } from 'solid-js';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createSuggestions, findTyped, type Suggestions } from './create-suggestions.ts';
import styles from './recipient-field.module.css';

const LONGEST_NAME = 125;

interface RecipientFieldProps {
  readonly friends: Friends;
  readonly name: string;
  readonly onInput: (name: string) => void;
  readonly onChoose: (name: string) => void;
}

const SuggestedName = (props: { readonly name: string; readonly typedName: string }) => {
  const start = () => findTyped(props.name, props.typedName);
  const end = () => start() + props.typedName.length;
  return (
    <>
      {props.name.slice(0, start())}
      <strong>{props.name.slice(start(), end())}</strong>
      {props.name.slice(end())}
    </>
  );
};

const SuggestionList = (props: { readonly suggestions: Suggestions; readonly typedName: string }) => (
  <ul class={styles['suggestions']}>
    <For each={props.suggestions.names()}>
      {(name, index) => (
        <li>
          <button
            type="button"
            tabindex="-1"
            aria-current={index() === props.suggestions.position() ? 'true' : undefined}
            onPointerDown={(event) => event.preventDefault()}
            onMouseDown={(event) => event.preventDefault()}
            onPointerEnter={() => props.suggestions.point(index())}
            onClick={() => props.suggestions.choose(index())}
          >
            <SuggestedName name={name} typedName={props.typedName} />
          </button>
        </li>
      )}
    </For>
  </ul>
);

export const RecipientField = (props: RecipientFieldProps) => {
  const readText = useWindowTexts();
  const suggestions = createSuggestions(props);
  const actions: Readonly<Record<string, () => void>> = {
    ArrowUp: () => suggestions.step(-1),
    ArrowDown: () => suggestions.step(1),
    Enter: () => suggestions.choose(suggestions.position()),
  };
  return (
    <div class={styles['recipient']}>
      <TextField
        type="text"
        label={readText('catalog.gift_wrapping_new.name_hint')}
        longestText={LONGEST_NAME}
        text={props.name}
        keyActions={actions}
        onInput={(name) => {
          props.onInput(name);
          suggestions.open();
        }}
        onLeave={suggestions.close}
      />
      <Show when={suggestions.names().length > 0}>
        <SuggestionList suggestions={suggestions} typedName={props.name} />
      </Show>
    </div>
  );
};
