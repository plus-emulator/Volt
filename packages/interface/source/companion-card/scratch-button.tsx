import type { Player } from '@volt/world';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface ScratchButtonProps {
  readonly petId: number;
  readonly player: Player;
  readonly onScratch: (petId: number) => void;
}

export const ScratchButton = (props: ScratchButtonProps) => {
  const scratchesLeft = followSource(props.player, ({ details }) => details?.scratchesLeft ?? 0);
  return (
    <PushButton isDisabled={scratchesLeft() === 0} onPress={() => props.onScratch(props.petId)}>
      Scratch ({scratchesLeft()})
    </PushButton>
  );
};
