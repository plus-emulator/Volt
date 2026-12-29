import type { Player } from '@volt/world';
import { For } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { ClubMoveButton } from './club-move-button.tsx';

interface DanceButtonsProps {
  readonly player: Player;
  readonly danceNumber: number;
  readonly onDance: (danceNumber: number) => void;
}

const PLAIN_DANCE = 1;
const CLUB_DANCES = [
  { danceNumber: 2, title: 'Pogo Mogo' },
  { danceNumber: 3, title: 'Duck Funk' },
  { danceNumber: 4, title: 'The Rollie' },
];

export const DanceButtons = (props: DanceButtonsProps) => (
  <>
    <PushButton isDisabled={props.danceNumber === 0} onPress={() => props.onDance(0)}>
      Stop Dancing
    </PushButton>
    <PushButton isPressed={props.danceNumber === PLAIN_DANCE} onPress={() => props.onDance(PLAIN_DANCE)}>
      Dance
    </PushButton>
    <For each={CLUB_DANCES}>
      {({ danceNumber, title }) => (
        <ClubMoveButton
          player={props.player}
          isPressed={props.danceNumber === danceNumber}
          onPress={() => props.onDance(danceNumber)}
        >
          {title}
        </ClubMoveButton>
      )}
    </For>
  </>
);
