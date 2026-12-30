import type { ScreenChoice, ScreenChoices } from '@volt/world';
import { For } from 'solid-js';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ChoiceFields, LONGEST_NAME } from './choice-fields.tsx';

interface ChoicesFieldsProps {
  readonly content: ScreenChoices;
  readonly onChange: (content: ScreenChoices) => void;
}

const MOST_CHOICES = 20;

export const ChoicesFields = (props: ChoicesFieldsProps) => {
  const readText = useWindowTexts();
  const change = (choices: readonly ScreenChoice[]): void => props.onChange({ ...props.content, choices });
  const rewrite = (changed: number, part: Partial<ScreenChoice>): void =>
    change(props.content.choices.map((choice, position) => (position === changed ? { ...choice, ...part } : choice)));
  const remove = (removed: number): void =>
    change(props.content.choices.filter((_choice, position) => position !== removed));
  return (
    <>
      <LabelledField title={readText('wired.ui.cutscene.identifier')}>
        <TextField
          type="text"
          label={readText('wired.ui.cutscene.identifier')}
          hint="question1"
          text={props.content.name}
          longestText={LONGEST_NAME}
          onInput={(name) => props.onChange({ ...props.content, name })}
        />
      </LabelledField>
      <p>{readText('wired.ui.cutscene.identifier.description')}</p>
      <strong>{readText('wired.ui.cutscene.options')}</strong>
      <For each={props.content.choices} keyed={false}>
        {(choice, position) => (
          <ChoiceFields
            choice={choice()}
            number={position + 1}
            onChange={(part) => rewrite(position, part)}
            onRemove={() => remove(position)}
          />
        )}
      </For>
      <PushButton
        isDisabled={props.content.choices.length >= MOST_CHOICES}
        onPress={() => change([...props.content.choices, { name: '', text: '' }])}
      >
        {readText('wired.ui.cutscene.add_option')}
      </PushButton>
    </>
  );
};
