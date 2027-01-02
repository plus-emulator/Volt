import { isRoomOwner } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './room-settings-page.module.css';
import parts from './wired-parts.module.css';

export const RoomReloading = (props: { readonly controls: Pick<HotelControls, 'room' | 'wired' | 'wiredMenu'> }) => {
  const text = useWiredTexts();
  const { room } = props.controls;
  const { wired } = props.controls.wired;
  const { commands } = props.controls.wiredMenu;
  const [isAsking, setIsAsking] = createSignal(false);
  const isOwner = followSource(room, isRoomOwner);
  const canChange = followSource(wired, (source) => source.canChange);
  return (
    <div class={[parts['slot'], styles['choice']]}>
      <h5 class={styles['title']}>{text('wiredmenu.settings.room_settings.room_state')}</h5>
      <div class={styles['commands']}>
        <PushButton isDisabled={!canChange()} onPress={() => commands.reloadRoom(false)}>
          {text('wiredmenu.settings.room_state.reload')}
        </PushButton>
        <span class={parts['danger']} data-part="danger">
          <PushButton isDisabled={!isOwner()} onPress={() => setIsAsking(true)}>
            {text('wiredmenu.settings.room_state.roll_back')}
          </PushButton>
        </span>
      </div>
      <Show when={isAsking()}>
        <ConfirmationCard
          frame="red"
          question={text('wiredmenu.settings.room_state.roll_back')}
          consequence={text('wiredmenu.settings.room_state.roll_back.warning')}
          confirmTitle={text('generic.ok')}
          onConfirm={() => commands.reloadRoom(true)}
          onClose={() => setIsAsking(false)}
        />
      </Show>
    </div>
  );
};
