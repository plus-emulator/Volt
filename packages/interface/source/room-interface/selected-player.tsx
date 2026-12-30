import type { Avatar } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { AvatarCard } from '../avatar-card/avatar-card.tsx';
import { AvatarSheet } from '../avatar-card/avatar-sheet.tsx';
import { isPhone } from '../is-phone.ts';
import type { RoomControls } from '../room-controls.ts';
import { SelectedMenu } from './selected-menu.tsx';

interface SelectedPlayerProps {
  readonly target: Avatar;
  readonly controls: RoomControls;
}

export const SelectedPlayer = (props: SelectedPlayerProps) => {
  const { player, selection } = props.controls;
  const [isChangingName, setChangingName] = createSignal(false);
  const [isMoreShown, setMoreShown] = createSignal(false);
  const isOwnAvatar = () => props.target.accountId === player.details?.id;
  const hasSheet = () => isPhone() && !props.target.isBlocked;
  const isMenuOpen = () => (hasSheet() ? isMoreShown() : selection.isMenuOpen());
  const card = () => ({
    target: props.target,
    isOwnAvatar: isOwnAvatar(),
    isChangingName: isChangingName(),
    people: props.controls,
    onClose: selection.deselect,
  });
  return (
    <>
      <Show when={!props.target.isBlocked}>
        <Show when={hasSheet()} fallback={<AvatarCard {...card()} />}>
          <AvatarSheet {...card()} onShowMore={() => setMoreShown(!isMoreShown())} />
        </Show>
      </Show>
      <Show when={isMenuOpen()}>
        <SelectedMenu
          target={props.target}
          controls={props.controls}
          isOwnAvatar={isOwnAvatar()}
          onChangeName={() => setChangingName(true)}
          onClose={() => {
            setMoreShown(false);
            selection.closeMenu();
          }}
        />
      </Show>
    </>
  );
};
