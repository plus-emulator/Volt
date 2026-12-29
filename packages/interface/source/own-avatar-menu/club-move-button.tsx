import type { Player } from '@volt/world';
import type { Element as SolidElement } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface ClubMoveButtonProps {
  readonly player: Player;
  readonly isPressed?: boolean;
  readonly onPress: () => void;
  readonly children: SolidElement;
}

export const ClubMoveButton = (props: ClubMoveButtonProps) => {
  const isClubMember = followSource(props.player, (player) => player.isClubMember);
  return (
    <PushButton isDisabled={!isClubMember()} isPressed={props.isPressed ?? false} onPress={props.onPress}>
      {props.children}
      {!isClubMember() && ' (club)'}
    </PushButton>
  );
};
