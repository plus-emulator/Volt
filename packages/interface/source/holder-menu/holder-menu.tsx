import type { HolderMenu as Menu } from '@volt/world';
import { For } from 'solid-js';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeInView } from '../following-frame/place-frame.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import type { WiredRoomControls } from '../wired-room-controls.ts';
import styles from './holder-menu.module.css';

interface HolderMenuProps {
  readonly menu: Menu;
  readonly controls: WiredRoomControls;
  readonly view: RoomView;
}

export const HolderMenu = (props: HolderMenuProps) => {
  const choose = (entryId: number): void => {
    props.controls.chooseMenuEntry(props.menu.holder, entryId);
    props.controls.snapshot.clicks.closeMenu();
  };
  return (
    <FollowingFrame place={placeInView} follow={(onMove) => props.view.followHolder(props.menu.holder, onMove)}>
      <div class={styles['menu']}>
        <For each={props.menu.entries}>
          {({ id, isEnabled, text }) => (
            <PushButton isDisabled={!isEnabled} onPress={() => choose(id)}>
              {text}
            </PushButton>
          )}
        </For>
      </div>
    </FollowingFrame>
  );
};
