import { Show, useContext } from 'solid-js';
import { MenuClosing } from '../avatar-menu/menu-command.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface RespectButtonProps {
  readonly controls: Pick<HotelControls, 'avatar' | 'player'>;
  readonly accountId: number;
}

export const RespectButton = (props: RespectButtonProps) => {
  const { avatar, player } = props.controls;
  const closeMenu = useContext(MenuClosing);
  const readText = useWindowTexts();
  const respectsLeft = followSource(player, ({ details }) => details?.respectsLeft ?? 0);
  const respect = (): void => {
    const isLast = respectsLeft() === 1;
    avatar.respect(props.accountId);
    if (isLast) closeMenu();
  };
  return (
    <Show when={respectsLeft() > 0}>
      <PushButton onPress={respect}>{readText('infostand.button.respect', { count: respectsLeft() })}</PushButton>
    </Show>
  );
};
