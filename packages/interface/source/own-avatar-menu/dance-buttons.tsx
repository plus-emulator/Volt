import type { Player } from '@volt/world';
import { For } from 'solid-js';
import { CLUB_DANCES, PLAIN_DANCE } from '../avatar-moves.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { ClubMoveButton } from './club-move-button.tsx';

interface DanceButtonsProps {
  readonly player: Player;
  readonly danceNumber: number;
  readonly onDance: (danceNumber: number) => void;
}

export const DanceButtons = (props: DanceButtonsProps) => (
  <>
    <PushButton isDisabled={props.danceNumber === 0} onPress={() => props.onDance(0)}>
      Stop Dancing
    </PushButton>
    <PushButton
      isPressed={props.danceNumber === PLAIN_DANCE.danceNumber}
      onPress={() => props.onDance(PLAIN_DANCE.danceNumber)}
    >
      {PLAIN_DANCE.title}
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
