import type { MatchRanking, RankedContestant } from '@volt/world';
import { Show } from 'solid-js';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './ranked-row.module.css';

interface RankedRowProps {
  readonly entry: RankedContestant;
  readonly ranking: MatchRanking;
  readonly controls: Pick<HotelControls, 'groups' | 'player' | 'profile'>;
}

export const RankedRow = (props: RankedRowProps) => {
  const { groups, player, profile } = props.controls;
  const isGroup = () => props.ranking.scope === 'groups';
  const isOwn = () => props.entry.id === (isGroup() ? props.ranking.ownGroupId : player.details?.id);
  const open = (): void => {
    if (isGroup()) groups.windows.open(props.entry.id);
    else profile.commands.open(props.entry.id);
  };
  return (
    <div class={styles['row']} aria-current={isOwn() ? 'true' : undefined}>
      <b class={styles['rank']}>{props.entry.rank}</b>
      <button class={styles['picture']} type="button" aria-label={props.entry.name} onClick={open}>
        <Show when={isGroup()} fallback={<SpeakerFace speaker={{ figure: props.entry.figure, kind: 'player' }} />}>
          <GroupBadgeImage code={props.entry.figure} />
        </Show>
      </button>
      <span class={styles['name']}>{props.entry.name}</span>
      <b>{props.entry.score}</b>
    </div>
  );
};
