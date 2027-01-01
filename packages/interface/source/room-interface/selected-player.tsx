import type { Avatar } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { AvatarCard } from '../avatar-card/avatar-card.tsx';
import { AvatarSheet } from '../avatar-card/avatar-sheet.tsx';
import { isUprightPhone } from '../is-phone.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { SelectedMenu } from './selected-menu.tsx';

interface SelectedPlayerProps {
  readonly target: Avatar;
  readonly controls: HotelControls;
}

export const SelectedPlayer = (props: SelectedPlayerProps) => {
  const { player, selection } = props.controls;
  const [isMoreShown, setMoreShown] = createSignal(false);
  const isOwnAvatar = () => props.target.accountId === player.details?.id;
  const hasSheet = () => isUprightPhone() && !props.target.isBlocked;
  const isMenuOpen = () => (hasSheet() ? isMoreShown() : selection.isMenuOpen());
  return (
    <>
      <Show when={!props.target.isBlocked}>
        <Show
          when={hasSheet()}
          fallback={
            <AvatarCard
              target={props.target}
              isOwnAvatar={isOwnAvatar()}
              controls={props.controls}
              onClose={selection.deselect}
            />
          }
        >
          <AvatarSheet
            target={props.target}
            isOwnAvatar={isOwnAvatar()}
            controls={props.controls}
            onClose={selection.deselect}
            onShowMore={() => setMoreShown(!isMoreShown())}
          />
        </Show>
      </Show>
      <Show when={isMenuOpen()}>
        <SelectedMenu
          target={props.target}
          controls={props.controls}
          isOwnAvatar={isOwnAvatar()}
          onClose={() => {
            setMoreShown(false);
            selection.closeMenu();
          }}
        />
      </Show>
    </>
  );
};
