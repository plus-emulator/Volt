import type { ScreenChoice, ScreenChoices } from '@volt/world';
import { For } from 'solid-js';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './screen-setup-panel.module.css';

interface ChoicesFieldsProps {
  readonly content: ScreenChoices;
  readonly onChange: (content: ScreenChoices) => void;
}

const LONGEST_NAME = 40;
const LONGEST_TEXT = 120;
const MOST_CHOICES = 20;

export const ChoicesFields = (props: ChoicesFieldsProps) => {
  const change = (choices: readonly ScreenChoice[]): void => props.onChange({ ...props.content, choices });
  const rewrite = (changed: number, part: Partial<ScreenChoice>): void =>
    change(props.content.choices.map((choice, position) => (position === changed ? { ...choice, ...part } : choice)));
  const remove = (removed: number): void =>
    change(props.content.choices.filter((_choice, position) => position !== removed));
  return (
    <>
      <LabelledField title="Name, used by Wired boxes">
        <TextField
          type="text"
          label="shop_menu"
          text={props.content.name}
          longestText={LONGEST_NAME}
          onInput={(name) => props.onChange({ ...props.content, name })}
        />
      </LabelledField>
      <For each={props.content.choices} keyed={false}>
        {(choice, position) => (
          <div class={styles['choice']}>
            <TextField
              type="text"
              label={`Name ${position + 1}`}
              text={choice().name}
              longestText={LONGEST_NAME}
              onInput={(name) => rewrite(position, { name })}
            />
            <TextField
              type="text"
              label="Text of the choice"
              text={choice().text}
              longestText={LONGEST_TEXT}
              onInput={(text) => rewrite(position, { text })}
            />
            <PushButton label={`Remove choice ${position + 1}`} onPress={() => remove(position)}>
              ×
            </PushButton>
          </div>
        )}
      </For>
      <PushButton
        isDisabled={props.content.choices.length >= MOST_CHOICES}
        onPress={() => change([...props.content.choices, { name: '', text: '' }])}
      >
        Add a choice
      </PushButton>
    </>
  );
};
