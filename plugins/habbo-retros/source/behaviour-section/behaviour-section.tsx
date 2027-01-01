import { CheckField, type PluginApi, SelectField, SliderField } from '@volt/plugin-api';
import { FieldHint } from '../field-hint/field-hint.tsx';
import type { OpenIn, PopupMode, SaveRequest } from '../generated/messages.ts';
import type { SetupForm } from '../setup-form.ts';
import styles from './behaviour-section.module.css';

interface BehaviourSectionProps {
  readonly draft: SaveRequest;
  readonly form: SetupForm;
  readonly hotel: PluginApi;
}

const POPUP_MODES: readonly PopupMode[] = ['Daily', 'EveryLogin', 'Never'];
const OPEN_PLACES: readonly OpenIn[] = ['Window', 'Tab'];
const LONGEST_DELAY_SECONDS = 60;
const SHORTEST_GRACE_HOURS = 30;
const LONGEST_GRACE_HOURS = 72;

export const BehaviourSection = (props: BehaviourSectionProps) => {
  const { text } = props.hotel;
  return (
    <>
      <SelectField
        title={text('setup.popup')}
        options={POPUP_MODES.map((value) => ({ value, title: text(`setup.popup.${value}`) }))}
        value={props.draft.popup}
        onChange={(popup) => props.form.change({ popup })}
      />
      <SliderField
        title={text('setup.delay', { seconds: props.draft.popupDelaySeconds })}
        value={props.draft.popupDelaySeconds}
        most={LONGEST_DELAY_SECONDS}
        onChange={(popupDelaySeconds) => props.form.change({ popupDelaySeconds })}
      />
      <div class={styles['field']}>
        <SelectField
          title={text('setup.open_in')}
          options={OPEN_PLACES.map((value) => ({ value, title: text(`setup.open.${value}`) }))}
          value={props.draft.openIn}
          onChange={(openIn) => props.form.change({ openIn })}
        />
        <FieldHint>{text('setup.open_hint')}</FieldHint>
      </div>
      <div class={styles['field']}>
        <SliderField
          title={text('setup.grace', { hours: props.draft.graceHours })}
          value={props.draft.graceHours}
          least={SHORTEST_GRACE_HOURS}
          most={LONGEST_GRACE_HOURS}
          onChange={(graceHours) => props.form.change({ graceHours })}
        />
        <FieldHint>{text('setup.grace_hint')}</FieldHint>
      </div>
      <CheckField
        title={text('setup.toolbar')}
        isChecked={props.draft.toolbar}
        onChange={(toolbar) => props.form.change({ toolbar })}
      />
      <CheckField
        title={text('setup.bubble')}
        isChecked={props.draft.bubbleAlert}
        onChange={(bubbleAlert) => props.form.change({ bubbleAlert })}
      />
    </>
  );
};
