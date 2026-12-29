import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './navigator-panel.module.css';

interface NavigatorFooterProps {
  readonly controls: NavigatorControls;
  readonly onCreate: () => void;
}

export const NavigatorFooter = (props: NavigatorFooterProps) => {
  const { enterRandomRoom, enterRoom, navigator, openEventShop } = props.controls;
  const homeRoomId = followSource(navigator, (source) => source.homeRoomId);
  return (
    <div class={styles['footer']}>
      <button class={styles['create']} type="button" onClick={() => props.onCreate()}>
        Create a room
      </button>
      <div class={styles['buttons']}>
        <PushButton onPress={openEventShop}>Start an event</PushButton>
        <PushButton onPress={enterRandomRoom}>Random room</PushButton>
        <Show when={homeRoomId() > 0}>
          <PushButton onPress={() => enterRoom(homeRoomId())}>Go home</PushButton>
        </Show>
      </div>
    </div>
  );
};
