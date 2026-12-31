import type { ScreenChoice, ScreenChoices } from '@volt/world';
import { For } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { TITLE_KEYS } from '../wired-screens/usual-texts.ts';
import { ChoiceRow } from './choice-row.tsx';
import styles from './choices-editor.module.css';
import { NameField } from './name-field.tsx';
import { LONGEST_NAME, LONGEST_TITLE } from './screen-limits.ts';

interface ChoicesEditorProps {
  readonly title: string;
  readonly content: ScreenChoices;
  readonly onTitle: (title: string) => void;
  readonly onContent: (content: ScreenChoices) => void;
}

const MOST_CHOICES = 20;
const EMPTY_CHOICE: ScreenChoice = { name: '', text: '' };

export const ChoicesEditor = (props: ChoicesEditorProps) => {
  loadPanelArt('wired-screens');
  const readText = useWindowTexts();
  const choices = () => (props.content.choices.length > 0 ? props.content.choices : [EMPTY_CHOICE]);
  const change = (changed: readonly ScreenChoice[]): void => props.onContent({ ...props.content, choices: changed });
  const rewrite = (changed: number, part: Partial<ScreenChoice>): void =>
    change(choices().map((choice, position) => (position === changed ? { ...choice, ...part } : choice)));
  return (
    <div class={styles['form']}>
      <strong>{readText('wired.ui.cutscene.identifier')}</strong>
      <NameField
        label={readText('wired.ui.cutscene.identifier')}
        hint="question1"
        name={props.content.name}
        longestName={LONGEST_NAME}
        onInput={(name) => props.onContent({ ...props.content, name })}
      />
      <p class={styles['note']}>{readText('wired.ui.cutscene.identifier.description')}</p>
      <strong>{readText('wired.ui.title')}</strong>
      <TextField
        type="text"
        label={readText('wired.ui.title')}
        hint={readText(TITLE_KEYS.choices)}
        text={props.title}
        longestText={LONGEST_TITLE}
        onInput={props.onTitle}
      />
      <strong class={styles['list']}>{readText('wired.ui.cutscene.options')}</strong>
      <For each={choices()} keyed={false}>
        {(choice, position) => (
          <ChoiceRow
            choice={choice()}
            number={position + 1}
            canRemove={choices().length > 1}
            onChange={(part) => rewrite(position, part)}
            onRemove={() => change(choices().filter((_choice, other) => other !== position))}
          />
        )}
      </For>
      <PushButton isDisabled={choices().length >= MOST_CHOICES} onPress={() => change([...choices(), EMPTY_CHOICE])}>
        {readText('wired.ui.cutscene.add_option')}
      </PushButton>
    </div>
  );
};
