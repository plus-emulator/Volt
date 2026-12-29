import { createEffect, For, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { followSource } from '../follow-source.ts';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import textStyles from '../text-field/text-field.module.css';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import styles from './wired-fields.module.css';

const MILLISECONDS = 1000;
const MINUTE_TEXT_LENGTH = 16;
const NAME_SEPARATOR = '\t';
const READ_KEY = 0;
const WRITE_KEY = 1;

export const longNumber =
  (highAt: number, lowAt: number, title: string): WiredField =>
  (props) => (
    <NumberField
      title={title}
      least={-Number.MAX_SAFE_INTEGER}
      most={Number.MAX_SAFE_INTEGER}
      value={props.form.readLong(highAt, lowAt)}
      onChange={(value) => props.form.writeLong(highAt, lowAt, value)}
    />
  );

const formatMoment = (seconds: number): string => {
  if (seconds === 0) return '';
  const moment = new Date(seconds * MILLISECONDS);
  const localClock = new Date(moment.getTime() - moment.getTimezoneOffset() * 60 * MILLISECONDS);
  return localClock.toISOString().slice(0, MINUTE_TEXT_LENGTH);
};

export const moment =
  (at: number, title: string): WiredField =>
  (props) => (
    <LabelledField title={title}>
      <input
        class={textStyles['field']}
        type="datetime-local"
        value={formatMoment(props.form.readNumber(at))}
        onChange={(event) => {
          const chosen = new Date(event.currentTarget.value).getTime();
          props.form.writeNumber(at, Number.isNaN(chosen) ? 0 : Math.floor(chosen / MILLISECONDS));
        }}
      />
    </LabelledField>
  );

export const inputNames: WiredField = (props) => {
  const chosen = (): readonly string[] => props.form.settings().text.split(NAME_SEPARATOR).filter(Boolean);
  const offered = (): readonly string[] => [
    ...new Set([...props.form.box.suggestions.inputNames, ...props.form.box.settings.text.split(NAME_SEPARATOR)]),
  ];
  const toggle = (name: string): void => {
    const names = new Set(chosen()).symmetricDifference(new Set([name]));
    props.form.change({ text: [...names].join(NAME_SEPARATOR) });
  };
  return (
    <fieldset class={styles['checks']}>
      <legend class={styles['title']}>Inputs to listen to</legend>
      <For each={offered().filter(Boolean)} fallback={<p class={styles['note']}>No window in this room has inputs.</p>}>
        {(name) => <CheckField title={name} isChecked={chosen().includes(name)} onChange={() => toggle(name)} />}
      </For>
    </fieldset>
  );
};

export const snapshotButton: WiredField = (props) => (
  <PushButton onPress={() => props.form.controls.applySnapshot(props.form.box.furnitureId)}>
    Put the furniture back as saved
  </PushButton>
);

export const shareButton: WiredField = (props) => (
  <PushButton onPress={() => props.form.controls.shareAddons(props.form.box.furnitureId)}>Share again now</PushButton>
);

export const ownFigureButton: WiredField = (props) => (
  <PushButton onPress={() => props.form.writePart(1, props.form.controls.readOwnFigure())}>Copy my clothes</PushButton>
);

const storeKey = (form: WiredForm, part: number, key: string): void => {
  const keys = [READ_KEY, WRITE_KEY].map((position) => (position === part ? key : form.readPart(position)));
  const numbers = keys[WRITE_KEY] === '' ? [0] : form.settings().numbers;
  form.change({ text: keys.join(NAME_SEPARATOR), numbers });
};

export const manyDeletions: WiredField = (props) => (
  <Show when={props.form.readPart(WRITE_KEY) !== ''}>
    <CheckField
      title="Allow deleting many variables at once"
      isChecked={props.form.readNumber(0) === 1}
      onChange={(isChecked) => props.form.writeNumber(0, isChecked ? 1 : 0)}
    />
  </Show>
);

export const webKey = (title: string, isReadKey: boolean): WiredField => {
  const part = isReadKey ? READ_KEY : WRITE_KEY;
  return (props) => {
    const reply = followSource(props.form.controls.wired, (wired) => wired.reply);
    createEffect(reply, (received) => {
      if (received?.kind === 'keyCreated' && received.isReadKey === isReadKey) storeKey(props.form, part, received.key);
    });
    return (
      <LabelledField title={title}>
        <input class={textStyles['field']} readonly value={props.form.readPart(part)} />
        <PushButton onPress={() => props.form.controls.createKey(props.form.box.furnitureId, isReadKey)}>
          Make a new key
        </PushButton>
        <Show when={props.form.readPart(part) !== ''}>
          <PushButton onPress={() => storeKey(props.form, part, '')}>Remove this key</PushButton>
        </Show>
      </LabelledField>
    );
  };
};
