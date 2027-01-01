import { For } from 'solid-js';
import { type FieldText, ownWords } from './field-text.ts';
import { PushButton } from '../push-button/push-button.tsx';
import textStyles from '../text-field/text-field.module.css';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { note } from './note.tsx';
import { OptionRow } from './option-rows.tsx';
import { section } from './section.tsx';

const MILLISECONDS = 1000;
const MINUTE_TEXT_LENGTH = 16;
const PART_SEPARATOR = '\t';

const formatMoment = (seconds: number): string => {
  if (seconds === 0) return '';
  const moment = new Date(seconds * MILLISECONDS);
  const localClock = new Date(moment.getTime() - moment.getTimezoneOffset() * 60 * MILLISECONDS);
  return localClock.toISOString().slice(0, MINUTE_TEXT_LENGTH);
};

export const moment = (title: FieldText, at: number): WiredField =>
  section(title, [
    (props) => (
      <input
        class={textStyles['field']}
        type="datetime-local"
        aria-label={props.form.text(title)}
        value={formatMoment(props.form.readNumber(at))}
        onChange={(event) => {
          const chosen = new Date(event.currentTarget.value).getTime();
          props.form.writeNumber(at, Number.isNaN(chosen) ? 0 : Math.floor(chosen / MILLISECONDS));
        }}
      />
    ),
  ]);

export const inputNames: WiredField = section('wired.ui.input.title', [
  (props) => {
    const chosen = (): readonly string[] => props.form.settings().text.split(PART_SEPARATOR).filter(Boolean);
    const offered = [
      ...new Set([...props.form.box.suggestions.inputNames, ...props.form.box.settings.text.split(PART_SEPARATOR)]),
    ].filter(Boolean);
    const toggle = (name: string): void => {
      const names = new Set(chosen()).symmetricDifference(new Set([name]));
      props.form.change({ text: [...names].join(PART_SEPARATOR) });
    };
    const Empty = note(ownWords('No window in this room has inputs.'));
    return (
      <For each={offered} fallback={<Empty form={props.form} />}>
        {(name) => (
          <OptionRow
            form={props.form}
            type="checkbox"
            option={{ title: ownWords(name) }}
            isChosen={chosen().includes(name)}
            onChange={() => toggle(name)}
          />
        )}
      </For>
    );
  },
]);

export const shareButton: WiredField = (props) => (
  <PushButton onPress={() => props.form.controls.shareAddons(props.form.box.furnitureId)}>
    {props.form.text('wiredfurni.params.variables.addon_share.synchronize')}
  </PushButton>
);
