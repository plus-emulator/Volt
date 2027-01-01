import { createSignal, onCleanup, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { copyText } from '../copy-text.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { readPlainText } from '../read-plain-text.ts';
import textStyles from '../text-field/text-field.module.css';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import type { FieldText } from './field-text.ts';
import { note } from './note.tsx';
import { OptionRow } from './option-rows.tsx';
import { enabledWhen, row, section } from './section.tsx';

const PART_SEPARATOR = '\t';
const READ_KEY = 0;
const WRITE_KEY = 1;
const MANY_DELETIONS = {
  title: 'wiredfurni.params.web_api.permissions.bulk_delete',
  below: [note('wiredfurni.params.web_api.permissions.bulk_delete.info')],
} as const;

const storeKey = (form: WiredForm, part: number, key: string): void => {
  const keys = [READ_KEY, WRITE_KEY].map((position) => (position === part ? key : form.readPart(position)));
  const numbers = keys[WRITE_KEY] === '' ? [0] : form.settings().numbers;
  form.change({ text: keys.join(PART_SEPARATOR), numbers });
};

const hasWriteKey = (form: WiredForm): boolean => form.readPart(WRITE_KEY) !== '';

const manyDeletions: WiredField = (props) => {
  const [isAsking, setIsAsking] = createSignal(false);
  let isConfirmed = false;
  const change = (isChosen: boolean): void => {
    props.form.writeNumber(0, isChosen ? 1 : 0);
    isConfirmed = false;
    setIsAsking(isChosen);
  };
  return (
    <div>
      <OptionRow
        form={props.form}
        type="checkbox"
        option={MANY_DELETIONS}
        isChosen={props.form.readNumber(0) === 1}
        onChange={change}
      />
      <Show when={isAsking()}>
        <ConfirmationCard
          frame="red"
          question={props.form.text('wiredfurni.params.web_api.permissions.bulk_delete.warning.title')}
          consequence={readPlainText(props.form.text('wiredfurni.params.web_api.permissions.bulk_delete.warning.desc'))}
          confirmTitle={props.form.text('generic.ok')}
          onConfirm={() => {
            isConfirmed = true;
          }}
          onClose={() => {
            if (isConfirmed) setIsAsking(false);
            else change(false);
          }}
        />
      </Show>
    </div>
  );
};

export const webPermissions = section('wiredfurni.params.web_api.permissions', [
  enabledWhen(hasWriteKey, [manyDeletions]),
]);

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
