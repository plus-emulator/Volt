import type { RankedPlayer } from '@volt/world';
import { PlayerSummary } from '../friends-panel/player-summary.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './ranked-player-row.module.css';

interface RankedPlayerRowProps {
  readonly player: RankedPlayer;
  readonly counted: string;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}

export const RankedPlayerRow = (props: RankedPlayerRowProps) => (
  <button class={styles['row']} type="button" onClick={() => props.onOpenProfile(props.player.accountId)}>
    <b class={styles['rank']}>{props.player.rank}</b>
    <PlayerSummary
      name={props.player.name}
      figure={props.player.figure}
      note={`${props.player.score.toLocaleString()} ${props.counted}`}
      isOnline
      loadPortrait={props.loadPortrait}
    />
  </button>
);
