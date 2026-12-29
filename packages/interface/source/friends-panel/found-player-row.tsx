import type { FoundPlayer } from '@volt/world';
import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './player-row.module.css';
import { PlayerSummary } from './player-summary.tsx';

interface FoundPlayerRowProps {
  readonly player: FoundPlayer;
  readonly isFriend: boolean;
  readonly isAsked: boolean;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onAsk: () => void;
  readonly onMessage: () => void;
}

export const FoundPlayerRow = (props: FoundPlayerRowProps) => (
  <li class={styles['row']}>
    <PlayerSummary
      name={props.player.name}
      figure={props.player.figure}
      note={props.player.motto}
      isOnline={props.player.isOnline}
      loadPortrait={props.loadPortrait}
    />
    <Show when={!props.isFriend} fallback={<PushButton onPress={props.onMessage}>Message</PushButton>}>
      <PushButton isDisabled={props.isAsked} onPress={props.onAsk}>
        {props.isAsked ? 'Asked' : 'Ask to be friends'}
      </PushButton>
    </Show>
  </li>
);
