import type { RoomSettings } from '@volt/world';
import { CheckField } from '../check-field/check-field.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { IdleField } from './idle-field.tsx';
import styles from './club-page.module.css';
import settingsStyles from './room-settings.module.css';
import type { SettingsPageProps } from './settings-page-props.ts';

const WALL_OPTIONS: readonly (readonly [number, WindowTextKey])[] = [
  [-2, 'navigator.roomsettings.wall_thickness.thinnest'],
  [-1, 'navigator.roomsettings.wall_thickness.thin'],
  [0, 'navigator.roomsettings.wall_thickness.normal'],
  [1, 'navigator.roomsettings.wall_thickness.thick'],
];
const FLOOR_OPTIONS: readonly (readonly [number, WindowTextKey])[] = [
  [-2, 'navigator.roomsettings.floor_thickness.thinnest'],
  [-1, 'navigator.roomsettings.floor_thickness.thin'],
  [0, 'navigator.roomsettings.floor_thickness.normal'],
  [1, 'navigator.roomsettings.floor_thickness.thick'],
];
const FLOOD_OPTIONS: readonly (readonly [RoomSettings['floodFilter'], WindowTextKey])[] = [
  ['strict', 'navigator.roomsettings.chat.flood.strict'],
  ['normal', 'navigator.roomsettings.chat.flood.normal'],
  ['loose', 'navigator.roomsettings.chat.flood.loose'],
];

const LookFields = (props: SettingsPageProps) => {
  const text = useWindowTexts();
  return (
    <div class={styles['look']}>
      <strong>{text('navigator.roomsettings.vip_settings')}</strong>
      <CheckField
        title={text('navigator.roomsettings.hide_walls')}
        isChecked={props.draft.hasHiddenWalls}
        isDisabled={!props.isClubMember}
        onChange={(hasHiddenWalls) => props.onChange({ hasHiddenWalls })}
      />
      <SelectField
        isTitleHidden
        title={text('navigator.roomsettings.wall')}
        options={WALL_OPTIONS.map(([value, key]) => ({ value, title: text(key) }))}
        value={props.draft.wallThickness}
        isDisabled={!props.isClubMember}
        onChange={(wallThickness) => props.onChange({ wallThickness })}
      />
      <SelectField
        isTitleHidden
        title={text('navigator.roomsettings.floor')}
        options={FLOOR_OPTIONS.map(([value, key]) => ({ value, title: text(key) }))}
        value={props.draft.floorThickness}
        isDisabled={!props.isClubMember}
        onChange={(floorThickness) => props.onChange({ floorThickness })}
      />
    </div>
  );
};

const BehaviourFields = (props: SettingsPageProps) => {
  const text = useWindowTexts();
  return (
    <div class={styles['behaviour']}>
      <strong>{text('navigator.roomsettings.room_behavior')}</strong>
      <CheckField
        title={text('navigator.roomsettings.do_not_leave_on_door_tile')}
        isChecked={!props.draft.isDoorTileExit}
        isDisabled={!props.isClubMember}
        onChange={(isStaying) => props.onChange({ isDoorTileExit: !isStaying })}
      />
      <IdleField
        title={text('navigator.roomsettings.idle_sleep')}
        isOn={props.draft.canFallAsleep}
        seconds={props.draft.secondsToSleep}
        error={props.findError('secondsToSleep')}
        isDisabled={!props.isClubMember}
        onSwitch={(canFallAsleep) => props.onChange({ canFallAsleep })}
        onType={(secondsToSleep) => props.onType({ secondsToSleep })}
        onLeave={props.onLeave}
      />
      <IdleField
        title={text('navigator.roomsettings.idle_autokick')}
        isOn={props.draft.hasIdleKick}
        seconds={props.draft.secondsToIdleKick}
        error={props.findError('secondsToIdleKick')}
        isDisabled={!props.isClubMember}
        onSwitch={(hasIdleKick) => props.onChange({ hasIdleKick })}
        onType={(secondsToIdleKick) => props.onType({ secondsToIdleKick })}
        onLeave={props.onLeave}
      />
    </div>
  );
};

export const ClubPage = (props: SettingsPageProps) => {
  const text = useWindowTexts();
  return (
    <div class={[settingsStyles['page'], styles['club']]}>
      <h3>{text('navigator.roomsettings.vip.caption')}</h3>
      <p>{text('navigator.roomsettings.vip.info')}</p>
      <LookFields {...props} />
      <BehaviourFields {...props} />
      <SelectField
        title={text('navigator.roomsettings.chat.flood_sensitivity')}
        options={FLOOD_OPTIONS.map(([value, key]) => ({ value, title: text(key) }))}
        value={props.draft.floodFilter}
        onChange={(floodFilter) => props.onChange({ floodFilter })}
      />
    </div>
  );
};
