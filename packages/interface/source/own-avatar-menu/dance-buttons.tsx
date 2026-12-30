import { For, Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { DANCES, PLAIN_DANCE_NUMBER } from '../avatar-moves.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ClubMark } from './club-mark.tsx';

interface DanceButtonsProps {
  readonly danceNumber: number;
  readonly onDance: (danceNumber: number) => void;
}

export const DanceButtons = (props: DanceButtonsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <MenuCommand isDisabled={props.danceNumber === 0} onPress={() => props.onDance(0)}>
        {readText('widget.memenu.dance.stop')}
      </MenuCommand>
      <For each={DANCES}>
        {({ danceNumber }) => (
          <MenuCommand onPress={() => props.onDance(danceNumber)}>
            {readText(`widget.memenu.dance${danceNumber}`)}
            <Show when={danceNumber !== PLAIN_DANCE_NUMBER}>
              <ClubMark />
            </Show>
          </MenuCommand>
        )}
      </For>
    </>
  );
};
