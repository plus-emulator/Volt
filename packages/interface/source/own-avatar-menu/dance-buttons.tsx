import { For } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { DANCES } from '../avatar-moves.ts';

interface DanceButtonsProps {
  readonly danceNumber: number;
  readonly onDance: (danceNumber: number) => void;
}

export const DanceButtons = (props: DanceButtonsProps) => (
  <>
    <MenuCommand isDisabled={props.danceNumber === 0} onPress={() => props.onDance(0)}>
      Stop Dancing
    </MenuCommand>
    <For each={DANCES}>
      {({ danceNumber, title }) => (
        <MenuCommand isPressed={props.danceNumber === danceNumber} onPress={() => props.onDance(danceNumber)}>
          {title}
        </MenuCommand>
      )}
    </For>
  </>
);
