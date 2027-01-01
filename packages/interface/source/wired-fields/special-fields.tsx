import type { FieldText } from './field-text.ts';
import { PushButton } from '../push-button/push-button.tsx';
import textStyles from '../text-field/text-field.module.css';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { section } from './section.tsx';

const MILLISECONDS = 1000;
const MINUTE_TEXT_LENGTH = 16;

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

export const shareButton: WiredField = (props) => (
  <PushButton onPress={() => props.form.controls.wired.commands.shareAddons(props.form.box.furnitureId)}>
    {props.form.text('wiredfurni.params.variables.addon_share.synchronize')}
  </PushButton>
);
