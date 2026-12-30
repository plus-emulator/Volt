import type { RankedPlayer, RankingScope } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './ranking-section.module.css';

interface RankedPlayerRowProps {
  readonly player: RankedPlayer;
  readonly scope: RankingScope;
  readonly isOwn?: boolean;
  readonly onOpenProfile: (accountId: number) => void;
}

const EMBLEMS: Readonly<Record<RankingScope, string>> = {
  allBadges: 'ranking',
  achievementScore: 'ranking-achievement',
  common: 'ranking',
  uncommon: 'ranking_uncommon',
  rare: 'ranking_rare',
  epic: 'ranking_very_rare',
  mythical: 'ranking_mythical',
  legendary: 'ranking_legendary',
  unique: 'ranking_unique',
};
const MEDALS = ['', 'gold', 'silver', 'bronze'];
const HIGHEST_SHOWN_RANK = 1000;

const writeRank = (rank: number): string => {
  if (rank <= 0) return '--';
  return rank >= HIGHEST_SHOWN_RANK ? `${HIGHEST_SHOWN_RANK}+` : String(rank);
};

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
      <b class={styles['score']}>{props.player.score.toLocaleString()}</b>
      <ArtIcon name={EMBLEMS[props.scope]} title="" />
    </button>
  );
  return props.isOwn ? row : <li>{row}</li>;
};
