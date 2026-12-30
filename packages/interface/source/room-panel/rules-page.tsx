import type { RoomSettings } from '@volt/world';
import { Show } from 'solid-js';
import type { OwnershipControls } from '../ownership-controls.ts';
import { SelectField } from '../select-field/select-field.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { BannedPlayers } from './banned-players.tsx';
import settingsStyles from './room-settings.module.css';
import styles from './rules-page.module.css';
import type { SettingsPageProps } from './settings-page-props.ts';

interface RulesPageProps extends SettingsPageProps {
  readonly controls: OwnershipControls;
  readonly isInside: boolean;
  readonly onOpenProfile: (accountId: number) => void;
}

const POWER_OPTIONS: readonly (readonly [RoomSettings['mutePolicy'], WindowTextKey])[] = [
  ['owner', 'navigator.roomsettings.moderation.none'],
  ['rightsHolders', 'navigator.roomsettings.moderation.rights'],
];
const KICK_OPTIONS: readonly (readonly [RoomSettings['kickPolicy'], WindowTextKey])[] = [
  ['rightsHolders', 'navigator.roomsettings.moderation.rights'],
  ['everyone', 'navigator.roomsettings.moderation.all'],
];

export const RulesPage = (props: RulesPageProps) => {
  const text = useWindowTexts();
  const powers = () => POWER_OPTIONS.map(([value, key]) => ({ value, title: text(key) }));
  return (
    <div class={[settingsStyles['page'], styles['rules']]}>
      <p>{text('navigator.roomsettings.moderation.header')}</p>
      <SelectField
        title={text('navigator.roomsettings.moderation.mute.header')}
        options={powers()}
        value={props.draft.mutePolicy}
        onChange={(mutePolicy) => props.onChange({ mutePolicy })}
      />
      <SelectField
        title={text('navigator.roomsettings.moderation.kick.header')}
        options={KICK_OPTIONS.map(([value, key]) => ({ value, title: text(key) }))}
        value={props.draft.kickPolicy}
        onChange={(kickPolicy) => props.onChange({ kickPolicy })}
      />
      <SelectField
        title={text('navigator.roomsettings.moderation.ban.header')}
        options={powers()}
        value={props.draft.banPolicy}
        onChange={(banPolicy) => props.onChange({ banPolicy })}
      />
      <Show when={props.isInside}>
        <BannedPlayers controls={props.controls} onOpenProfile={props.onOpenProfile} />
      </Show>
    </div>
  );
};
