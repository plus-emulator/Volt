import type { Player } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { followSource } from '../follow-source.ts';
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
    <Show when={scratchesLeft() > 0}>
      <MenuCommand onPress={() => props.onScratch(props.petId)}>
        {readText('infostand.button.petrespect', { count: scratchesLeft() })}
      </MenuCommand>
    </Show>
  );
};
