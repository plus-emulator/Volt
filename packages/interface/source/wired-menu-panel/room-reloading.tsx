import { isRoomOwner } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import styles from './wired-menu-panel.module.css';

interface RoomReloadingProps {
  readonly controls: WiredMenuControls;
}

type Reloading = 'reload' | 'rollBack';

const QUESTIONS: Readonly<Record<Reloading, string>> = {
  reload: 'Everybody enters the room again. Furniture stays where it is now.',
  rollBack: 'Everybody enters the room again. Furniture that moved or switched since the last reload goes back.',
};

export const RoomReloading = (props: RoomReloadingProps) => {
  const { commands, room, wired } = props.controls;
  const canChange = followSource(wired, (source) => source.canChange);
  const isOwner = followSource(room, isRoomOwner);
  const [asked, setAsked] = createSignal<Reloading>();
  const confirm = (reloading: Reloading): void => {
    setAsked(undefined);
    commands.reloadRoom(reloading === 'rollBack');
  };
  return (
    <Show when={canChange()}>
      <h3 class={styles['heading']}>State of the room</h3>
      <Show
        when={asked()}
        keyed
        fallback={
          <ButtonRow>
            <PushButton onPress={() => setAsked('reload')}>Reload the room</PushButton>
            <Show when={isOwner()}>
              <PushButton onPress={() => setAsked('rollBack')}>Roll back</PushButton>
            </Show>
          </ButtonRow>
        }
      >
        {(reloading) => (
          <>
            <p class={styles['text']}>{QUESTIONS[reloading]}</p>
            <ButtonRow>
              <PushButton onPress={() => setAsked(undefined)}>Cancel</PushButton>
              <PushButton isMainAction onPress={() => confirm(reloading)}>
                Confirm
              </PushButton>
            </ButtonRow>
          </>
        )}
      </Show>
    </Show>
  );
};
