import type { RoomSettings } from '@volt/world';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import type { SettingsPageProps } from './settings-page-props.ts';

const POWER_OPTIONS: readonly SelectOption<RoomSettings['mutePolicy']>[] = [
  { value: 'owner', title: 'Only the owner' },
  { value: 'rightsHolders', title: 'Players with rights' },
];
const KICK_OPTIONS: readonly SelectOption<RoomSettings['kickPolicy']>[] = [
  { value: 'rightsHolders', title: 'Players with rights' },
  { value: 'everyone', title: 'Everyone' },
];
const FLOOD_OPTIONS: readonly SelectOption<RoomSettings['floodFilter']>[] = [
  { value: 'strict', title: 'Strict' },
  { value: 'normal', title: 'Normal' },
  { value: 'loose', title: 'Loose' },
];

export const RulesPage = (props: SettingsPageProps) => (
  <>
    <SelectField
      title="Who may mute"
      options={POWER_OPTIONS}
      value={props.draft.mutePolicy}
      onChange={(mutePolicy) => props.onChange({ mutePolicy })}
    />
    <SelectField
      title="Who may kick"
      options={KICK_OPTIONS}
      value={props.draft.kickPolicy}
      onChange={(kickPolicy) => props.onChange({ kickPolicy })}
    />
    <SelectField
      title="Who may ban"
      options={POWER_OPTIONS}
      value={props.draft.banPolicy}
      onChange={(banPolicy) => props.onChange({ banPolicy })}
    />
    <SelectField
      title="Filter against chat floods"
      options={FLOOD_OPTIONS}
      value={props.draft.floodFilter}
      onChange={(floodFilter) => props.onChange({ floodFilter })}
    />
  </>
);
