import type { RoomSettings } from '@volt/world';
import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { CheckField } from '../check-field/check-field.tsx';
import { followSource } from '../follow-source.ts';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { RadioField } from '../radio-field/radio-field.tsx';
import { FieldWithError } from '../room-basics/field-with-error.tsx';
import { TextField } from '../text-field/text-field.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './access-page.module.css';
import { LockedNotice } from './locked-notice.tsx';
import settingsStyles from './room-settings.module.css';
import type { SettingsPageProps } from './settings-page-props.ts';

interface AccessPageProps extends SettingsPageProps {
  readonly hasGroup: boolean;
  readonly controls: Pick<HotelControls, 'openHelpPage' | 'player'>;
}

interface PasswordFieldProps extends SettingsPageProps {
  readonly field: 'password' | 'passwordAgain';
  readonly title: string;
}

const LONGEST_PASSWORD = 30;
const ENTER_LOCKED_ROOMS = 'room.owner.any';
const ACCESS_OPTIONS: readonly (readonly [RoomSettings['access'], WindowTextKey])[] = [
  ['open', 'navigator.roomsettings.doormode.open'],
  ['doorbell', 'navigator.roomsettings.doormode.doorbell'],
  ['hidden', 'navigator.roomsettings.doormode.invisible'],
  ['password', 'navigator.roomsettings.doormode.password'],
];
const PET_OPTIONS = [
  ['canPetsEnter', 'navigator.roomsettings.allowpets'],
  ['canPetsEat', 'navigator.roomsettings.allowfoodconsume'],
  ['hasSilentPets', 'navigator.roomsettings.mute_all_pets'],
] as const;

const PasswordField = (props: PasswordFieldProps) => (
  <LabelledField title={props.title}>
    <FieldWithError error={props.findError(props.field)}>
      <TextField
        type="password"
        label={props.title}
        hint=""
        text={props.draft[props.field]}
        longestText={LONGEST_PASSWORD}
        onInput={(password) => props.onType({ [props.field]: password })}
        onLeave={props.onLeave}
      />
    </FieldWithError>
  </LabelledField>
);

const AccessChoice = (props: SettingsPageProps) => {
  const text = useWindowTexts();
  return (
    <>
      <RadioField
        title={text('navigator.roomsettings.doormode')}
        options={ACCESS_OPTIONS.map(([value, key]) => ({ value, title: text(key) }))}
        value={props.draft.access}
        onChange={(access) => props.onChange({ access })}
      />
      <div class={styles['passwords']}>
        <Show when={props.draft.access === 'password'}>
          <PasswordField {...props} field="password" title={text('navigator.roomsettings.password')} />
          <PasswordField {...props} field="passwordAgain" title={text('navigator.roomsettings.passwordconfirm')} />
        </Show>
      </div>
    </>
  );
};

export const AccessPage = (props: AccessPageProps) => {
  const text = useWindowTexts();
  const isStaff = followSource(props.controls.player, ({ permissions }) => permissions.has(ENTER_LOCKED_ROOMS));
  return (
    <div class={[settingsStyles['page'], styles['access']]}>
      <h3>{text('navigator.roomsettings.roomaccess.caption')}</h3>
      <p>{text('navigator.roomsettings.roomaccess.info')}</p>
      <Show when={props.draft.isLocked && !isStaff()} fallback={<AccessChoice {...props} />}>
        <LockedNotice controls={props.controls} />
      </Show>
      <Show when={props.hasGroup}>
        <p>{text('navigator.roomsettings.roomaccess.guild.disclaimer')}</p>
      </Show>
      <div>
        <strong>{text('navigator.roomsettings.pets')}</strong>
        {PET_OPTIONS.map(([name, key]) => (
          <CheckField
            title={text(key)}
            isChecked={props.draft[name]}
            onChange={(isChecked) => props.onChange({ [name]: isChecked })}
          />
        ))}
      </div>
    </div>
  );
};
