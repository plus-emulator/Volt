import { For, onCleanup, Show } from 'solid-js';
import { copyText } from '../copy-text.ts';
import { type FieldText, ownWords } from './field-text.ts';
import { PushButton } from '../push-button/push-button.tsx';
import textStyles from '../text-field/text-field.module.css';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { note } from './note.tsx';
import { OptionRow } from './option-rows.tsx';
import { check } from './plain-fields.tsx';
import { row, section } from './section.tsx';

const MILLISECONDS = 1000;
const MINUTE_TEXT_LENGTH = 16;
const PART_SEPARATOR = '\t';
const READ_KEY = 0;
const WRITE_KEY = 1;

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

export const ownFigureButton: WiredField = (props) => (
  <PushButton onPress={() => props.form.writePart(1, props.form.controls.readOwnFigure())}>
    {props.form.text('wiredfurni.params.capture.figure')}
  </PushButton>
);

const storeKey = (form: WiredForm, part: number, key: string): void => {
  const keys = [READ_KEY, WRITE_KEY].map((position) => (position === part ? key : form.readPart(position)));
  const numbers = keys[WRITE_KEY] === '' ? [0] : form.settings().numbers;
  form.change({ text: keys.join(PART_SEPARATOR), numbers });
};

const manyDeletions = check(0, 'wiredfurni.params.web_api.permissions.bulk_delete', {
  below: [note('wiredfurni.params.web_api.permissions.bulk_delete.info')],
});

export const webPermissions: WiredField = (props) => {
  const Permissions = section('wiredfurni.params.web_api.permissions', [manyDeletions]);
  return (
    <Show when={props.form.readPart(WRITE_KEY) !== ''}>
      <Permissions form={props.form} />
    </Show>
  );
};

export const webKey = (title: FieldText, isReadKey: boolean): WiredField => {
  const part = isReadKey ? READ_KEY : WRITE_KEY;
  const hasKey = (form: WiredForm): boolean => form.readPart(part) !== '';
  const create: WiredField = (props) => (
    <PushButton onPress={() => props.form.controls.createKey(props.form.box.furnitureId, isReadKey)}>
      {props.form.text(
        hasKey(props.form) ? 'wiredfurni.params.web_api.regenerate' : 'wiredfurni.params.web_api.generate',
      )}
    </PushButton>
  );
  const clear: WiredField = (props) => (
    <PushButton isDisabled={!hasKey(props.form)} onPress={() => storeKey(props.form, part, '')}>
      {props.form.text('wiredfurni.params.web_api.clear')}
    </PushButton>
  );
  const copy: WiredField = (props) => (
    <PushButton isDisabled={!hasKey(props.form)} onPress={() => copyText(props.form.readPart(part))}>
      {props.form.text('wiredfurni.params.web_api.copy')}
    </PushButton>
  );
  const shownKey: WiredField = (props) => {
    const receiveKey = (): void => {
      const { reply } = props.form.controls.wired;
      if (reply?.kind === 'keyCreated' && reply.isReadKey === isReadKey) storeKey(props.form, part, reply.key);
    };
    onCleanup(props.form.controls.wired.subscribe(receiveKey));
    return (
      <input
        class={textStyles['field']}
        readonly
        aria-label={props.form.text(title)}
        value={props.form.readPart(part)}
      />
    );
  };
  return section(title, [row(create, clear, copy), shownKey]);
};
