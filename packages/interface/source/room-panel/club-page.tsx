import { Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { ThicknessFields } from '../thickness-fields/thickness-fields.tsx';
import { IdleField } from './idle-field.tsx';
import styles from './room-panel.module.css';
import type { ClubPageProps } from './settings-page-props.ts';

export const ClubPage = (props: ClubPageProps) => (
  <>
    <Show when={!props.isClubMember}>
      <p class={styles['hint']}>Only club members can change these settings.</p>
    </Show>
    <strong>Walls and floor</strong>
    <CheckField
      title="Hide the walls"
      isChecked={props.draft.hasHiddenWalls}
      isDisabled={!props.isClubMember}
      onChange={(hasHiddenWalls) => props.onChange({ hasHiddenWalls })}
    />
    <ThicknessFields {...props} />
    <strong>How avatars behave</strong>
    <CheckField
      title="Avatars leave when they step on the door tile"
      isChecked={props.draft.isDoorTileExit}
      isDisabled={!props.isClubMember}
      onChange={(isDoorTileExit) => props.onChange({ isDoorTileExit })}
    />
    <IdleField
      title="Idle avatars fall asleep"
      isOn={props.draft.canFallAsleep}
      seconds={props.draft.secondsToSleep}
      isDisabled={!props.isClubMember}
      onSwitch={(canFallAsleep) => props.onChange({ canFallAsleep })}
      onChange={(secondsToSleep) => props.onChange({ secondsToSleep })}
    />
    <IdleField
      title="Idle avatars are kicked"
      isOn={props.draft.hasIdleKick}
      seconds={props.draft.secondsToIdleKick}
      isDisabled={!props.isClubMember}
      onSwitch={(hasIdleKick) => props.onChange({ hasIdleKick })}
      onChange={(secondsToIdleKick) => props.onChange({ secondsToIdleKick })}
    />
  </>
);
