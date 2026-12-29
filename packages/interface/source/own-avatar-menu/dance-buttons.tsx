import { For } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';

interface DanceButtonsProps {
  readonly danceNumber: number;
  readonly onDance: (danceNumber: number) => void;
}

const DANCES = ['Dance', 'Pogo Mogo', 'Duck Funk', 'The Rollie'];

export const DanceButtons = (props: DanceButtonsProps) => (
  <>
    <PushButton isDisabled={props.danceNumber === 0} onPress={() => props.onDance(0)}>
      Stop Dancing
    </PushButton>
    <For each={DANCES}>
      {(title, position) => (
        <PushButton isPressed={props.danceNumber === position() + 1} onPress={() => props.onDance(position() + 1)}>
          {title}
        </PushButton>
      )}
    </For>
  </>
);
