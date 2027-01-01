import { isRoomOwner } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './chests-page.module.css';
import { createPause } from '../create-pause.ts';
import parts from './wired-parts.module.css';

const LOCKING_PAUSE = 500;

export const ChestLocks = (props: { readonly controls: Pick<HotelControls, 'room' | 'wired' | 'wiredChests'> }) => {
  const text = useWiredTexts();
  const { room } = props.controls;
  const { wired } = props.controls.wired;
  const { commands } = props.controls.wiredChests;
  const canChange = followSource(wired, (source) => source.canChange);
  const isOwner = followSource(room, isRoomOwner);
  const { isPausing, start } = createPause(LOCKING_PAUSE);
  const [isAsking, setIsAsking] = createSignal(false);
  const lock = (isLocked: boolean, isForEveryone: boolean): void => {
    commands.lockAll(isLocked, isForEveryone);
    start();
  };
  return (
    <section>
      <h4 class={parts['heading']}>{text('wiredmenu.chests.chest_control')}</h4>
      <div class={[parts['slot'], styles['locks']]}>
        <PushButton isDisabled={!canChange() || isPausing()} onPress={() => lock(true, false)}>
          {text('wiredmenu.chests.chest_control.lock_own')}
        </PushButton>
        <PushButton isDisabled={!canChange() || isPausing()} onPress={() => lock(false, false)}>
          {text('wiredmenu.chests.chest_control.unlock_own')}
        </PushButton>
        <PushButton isDisabled={!isOwner() || isPausing()} onPress={() => setIsAsking(true)}>
          {text('wiredmenu.chests.chest_control.lock_all')}
        </PushButton>
      </div>
      <Show when={isAsking()}>
        <ConfirmationCard
          question={text('wiredmenu.chests.chest_control.lock_all.warning.title')}
          consequence={text('wiredmenu.chests.chest_control.lock_all.warning.desc')}
          confirmTitle={text('generic.ok')}
          onConfirm={() => lock(true, true)}
          onClose={() => setIsAsking(false)}
        />
      </Show>
    </section>
  );
};
