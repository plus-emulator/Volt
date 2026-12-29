import { isRoomOwner } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { WiredChestControls } from '../wired-chest-controls.ts';
import styles from './wired-menu-panel.module.css';

export const ChestLocks = (props: { readonly controls: WiredChestControls }) => {
  const { commands, room } = props.controls;
  const isOwner = followSource(room, isRoomOwner);
  const [isAsking, setIsAsking] = createSignal(false);
  const lockEveryChest = (): void => {
    setIsAsking(false);
    commands.lockAll(true, true);
  };
  return (
    <>
      <h3 class={styles['heading']}>Locks</h3>
      <Show
        when={isAsking()}
        fallback={
          <ButtonRow>
            <PushButton onPress={() => commands.lockAll(true, false)}>Lock my chests</PushButton>
            <PushButton onPress={() => commands.lockAll(false, false)}>Unlock my chests</PushButton>
            <Show when={isOwner()}>
              <PushButton onPress={() => setIsAsking(true)}>Lock every chest</PushButton>
            </Show>
          </ButtonRow>
        }
      >
        <p class={styles['text']}>Only the owner of each chest can unlock it again.</p>
        <ButtonRow>
          <PushButton onPress={() => setIsAsking(false)}>Cancel</PushButton>
          <PushButton isMainAction onPress={lockEveryChest}>
            Lock every chest
          </PushButton>
        </ButtonRow>
      </Show>
    </>
  );
};
