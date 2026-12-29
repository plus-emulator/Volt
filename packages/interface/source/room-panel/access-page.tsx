import type { RoomSettings } from '@volt/world';
import { Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './room-panel.module.css';
import type { SettingsPageProps } from './settings-page-props.ts';

const LONGEST_PASSWORD = 30;
const ACCESS_OPTIONS: readonly SelectOption<RoomSettings['access']>[] = [
  { value: 'open', title: 'Everyone can enter' },
  { value: 'doorbell', title: 'Visitors ring the doorbell' },
  { value: 'password', title: 'Visitors need a password' },
  { value: 'hidden', title: 'Hidden from the list of rooms' },
];

export const AccessPage = (props: SettingsPageProps) => (
  <>
    <SelectField
      title="Door"
      options={ACCESS_OPTIONS}
      value={props.draft.access}
      onChange={(access) => props.onChange({ access })}
    />
    <Show when={props.draft.access === 'password'}>
      <LabelledField title="Password">
        <TextField
          type="text"
          label="Password of the room"
          text={props.draft.password}
          longestText={LONGEST_PASSWORD}
          onInput={(password) => props.onChange({ password })}
        />
      </LabelledField>
      <p class={styles['hint']}>The hotel never shows the old password, so type it again when you save.</p>
    </Show>
    <CheckField
      title="Visitors can bring pets"
      isChecked={props.draft.canPetsEnter}
      onChange={(canPetsEnter) => props.onChange({ canPetsEnter })}
    />
    <CheckField
      title="Pets of visitors can eat here"
      isChecked={props.draft.canPetsEat}
      onChange={(canPetsEat) => props.onChange({ canPetsEat })}
    />
    <CheckField
      title="Pets stay silent"
      isChecked={props.draft.hasSilentPets}
      onChange={(hasSilentPets) => props.onChange({ hasSilentPets })}
    />
    <CheckField
      title="Avatars can walk through each other"
      isChecked={props.draft.canWalkThrough}
      onChange={(canWalkThrough) => props.onChange({ canWalkThrough })}
    />
  </>
);
