import { isRoomOwner } from '@volt/world';
import { Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { WiredChestControls } from '../wired-chest-controls.ts';
import styles from './wired-menu-panel.module.css';

export const ChestLocks = (props: { readonly controls: WiredChestControls }) => {
  const { commands, room } = props.controls;
  const isOwner = followSource(room, isRoomOwner);
  return (
    <>
      <h3 class={styles['heading']}>Locks</h3>
      <ButtonRow>
        <PushButton onPress={() => commands.lockAll(true, false)}>Lock my chests</PushButton>
        <PushButton onPress={() => commands.lockAll(false, false)}>Unlock my chests</PushButton>
        <Show when={isOwner()}>
          <ConfirmedButton
            title="Lock every chest"
            question="Lock every chest?"
            consequence="Only the owner of each chest can unlock it again."
            onConfirm={() => commands.lockAll(true, true)}
          />
        </Show>
      </ButtonRow>
    </>
  );
};
