import type { RoomSettings } from '@volt/world';
import { Show } from 'solid-js';
import { RadioField } from '../radio-field/radio-field.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import type { OwnershipControls } from '../ownership-controls.ts';
import { BannedPlayers } from './banned-players.tsx';
import styles from './room-panel.module.css';
import type { SettingsPageProps } from './settings-page-props.ts';

interface RulesPageProps extends SettingsPageProps {
  readonly controls: OwnershipControls;
  readonly isInside: boolean;
}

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

export const RulesPage = (props: RulesPageProps) => (
  <>
    <RadioField
      isInRow
      title="Who may mute"
      options={POWER_OPTIONS}
      value={props.draft.mutePolicy}
      onChange={(mutePolicy) => props.onChange({ mutePolicy })}
    />
    <RadioField
      isInRow
      title="Who may kick"
      options={KICK_OPTIONS}
      value={props.draft.kickPolicy}
      onChange={(kickPolicy) => props.onChange({ kickPolicy })}
    />
    <RadioField
      isInRow
      title="Who may ban"
      options={POWER_OPTIONS}
      value={props.draft.banPolicy}
      onChange={(banPolicy) => props.onChange({ banPolicy })}
    />
    <RadioField
      isInRow
      title="Filter against chat floods"
      options={FLOOD_OPTIONS}
      value={props.draft.floodFilter}
      onChange={(floodFilter) => props.onChange({ floodFilter })}
    />
    <Show when={props.isInside}>
      <strong>Banned players</strong>
      <div class={styles['list']}>
        <BannedPlayers controls={props.controls} />
      </div>
    </Show>
  </>
);
