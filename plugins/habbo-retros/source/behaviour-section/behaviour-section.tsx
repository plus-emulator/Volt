import { CheckField, type PluginApi, SelectField } from '@volt/plugin-api';
import type { OpenIn, PopupMode, SaveRequest } from '../generated/messages.ts';
import { NumberField } from '../number-field/number-field.tsx';
import type { SetupForm } from '../setup-form.ts';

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
      <NumberField
        title={text('setup.delay')}
        value={props.draft.popupDelaySeconds}
        lowest={0}
        highest={LONGEST_DELAY_SECONDS}
        onChange={(popupDelaySeconds) => props.form.change({ popupDelaySeconds })}
      />
      <SelectField
        title={text('setup.open_in')}
        options={OPEN_PLACES.map((value) => ({ value, title: text(`setup.open.${value}`) }))}
        value={props.draft.openIn}
        onChange={(openIn) => props.form.change({ openIn })}
      />
      <small>{text('setup.open_hint')}</small>
      <NumberField
        title={text('setup.grace')}
        value={props.draft.graceHours}
        lowest={SHORTEST_GRACE_HOURS}
        highest={LONGEST_GRACE_HOURS}
        onChange={(graceHours) => props.form.change({ graceHours })}
      />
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
