import type { RankedPlayer } from '@volt/world';
import { PlayerSummary } from '../friends-panel/player-summary.tsx';
import { RankedButton } from '../ranked-button/ranked-button.tsx';
import type { RoomView } from '../room-view.ts';

interface RankedPlayerRowProps {
  readonly player: RankedPlayer;
  readonly counted: string;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}

export const RankedPlayerRow = (props: RankedPlayerRowProps) => (
  <RankedButton rank={props.player.rank} onPress={() => props.onOpenProfile(props.player.accountId)}>
    <PlayerSummary
      name={props.player.name}
      figure={props.player.figure}
      note={`${props.player.score.toLocaleString()} ${props.counted}`}
      isOnline
      loadPortrait={props.loadPortrait}
    />
  </RankedButton>
);
