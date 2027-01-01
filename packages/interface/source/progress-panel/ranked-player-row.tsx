import type { RankedPlayer } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './ranking-section.module.css';

interface RankedPlayerRowProps {
  readonly player: RankedPlayer;
  readonly emblem: string;
  readonly isOwn?: boolean;
  readonly onOpenProfile: (accountId: number) => void;
}

const MEDALS = ['', 'gold', 'silver', 'bronze'];
const writeRank = (rank: number): string => (rank < 0 ? '--' : String(rank));

export const RankedPlayerRow = (props: RankedPlayerRowProps) => {
  const row = (
    <button
      class={styles['row']}
      type="button"
      aria-current={props.isOwn ? 'true' : undefined}
      onClick={() => props.onOpenProfile(props.player.accountId)}
    >
      <b class={styles['rank']} data-medal={MEDALS[props.player.rank]}>
        {writeRank(props.player.rank)}
      </b>
      <span class={styles['face']}>
        <SpeakerFace speaker={{ figure: props.player.figure, kind: 'player' }} />
      </span>
      <span class={styles['player']}>{props.player.name}</span>
      <b class={styles['score']}>{String(props.player.score)}</b>
      <ArtIcon name={props.emblem} title="" />
    </button>
  );
  return props.isOwn ? row : <li>{row}</li>;
};
