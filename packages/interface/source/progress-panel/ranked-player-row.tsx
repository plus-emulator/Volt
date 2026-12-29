import type { RankedPlayer, RankingScope } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { RankedButton } from '../ranked-button/ranked-button.tsx';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './progress-panel.module.css';

interface RankedPlayerRowProps {
  readonly player: RankedPlayer;
  readonly scope: RankingScope;
  readonly counted: string;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}

const EMBLEMS: Readonly<Record<RankingScope, string>> = {
  allBadges: 'ranking',
  achievementScore: 'ranking',
  common: 'ranking',
  uncommon: 'ranking_uncommon',
  rare: 'ranking_rare',
  epic: 'ranking_very_rare',
  mythical: 'ranking_mythical',
  legendary: 'ranking_legendary',
  unique: 'ranking_unique',
};

export const RankedPlayerRow = (props: RankedPlayerRowProps) => (
  <RankedButton rank={props.player.rank} onPress={() => props.onOpenProfile(props.player.accountId)}>
    <span class={styles['face']}>
      <SpeakerFace speaker={{ figure: props.player.figure, kind: 'player' }} loadPortrait={props.loadPortrait} />
    </span>
    <span class={styles['player']}>{props.player.name}</span>
    <b class={styles['points']}>{props.player.score.toLocaleString()}</b>
    <ArtIcon name={EMBLEMS[props.scope]} title={props.counted} />
  </RankedButton>
);
