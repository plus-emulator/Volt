import type { Player } from '@volt/world';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface ScratchButtonProps {
  readonly petId: number;
  readonly player: Player;
  readonly onScratch: (petId: number) => void;
}

export const ScratchButton = (props: ScratchButtonProps) => {
  const readText = useWindowTexts();
  const scratchesLeft = followSource(props.player, ({ details }) => details?.scratchesLeft ?? 0);
  return (
    <PushButton isDisabled={scratchesLeft() === 0} onPress={() => props.onScratch(props.petId)}>
      {readText('infostand.button.petrespect', { count: scratchesLeft() })}
    </PushButton>
  );
};
