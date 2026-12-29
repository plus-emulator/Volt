import { isRoomOwner } from '@volt/world';
import { Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import { followSource } from '../follow-source.ts';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import styles from './wired-menu-panel.module.css';

interface RoomReloadingProps {
  readonly controls: WiredMenuControls;
}

export const RoomReloading = (props: RoomReloadingProps) => {
  const { commands, room, wired } = props.controls;
  const canChange = followSource(wired, (source) => source.canChange);
  const isOwner = followSource(room, isRoomOwner);
  return (
    <Show when={canChange()}>
      <h3 class={styles['heading']}>State of the room</h3>
      <ButtonRow>
        <ConfirmedButton
          title="Reload the room"
          question="Reload the room?"
          consequence="Everybody enters the room again. Furniture stays where it is now."
          onConfirm={() => commands.reloadRoom(false)}
        />
        <Show when={isOwner()}>
          <ConfirmedButton
            title="Roll back"
            question="Roll back the room?"
            consequence="Everybody enters the room again. Furniture that moved or switched since the last reload goes back."
            onConfirm={() => commands.reloadRoom(true)}
          />
        </Show>
      </ButtonRow>
    </Show>
  );
};
