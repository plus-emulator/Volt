import type { MatchRankingScope, RankedContestant } from '@volt/world';
import { Loading, Show } from 'solid-js';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './ranked-row.module.css';

interface RankedRowProps {
  readonly entry: RankedContestant;
  readonly scope: MatchRankingScope;
  readonly controls: SnowstormControls;
}

export const RankedRow = (props: RankedRowProps) => {
  const { groups, loadPortrait, player, profile } = props.controls;
  const isGroup = () => props.scope === 'groups';
  const isOwn = () => !isGroup() && props.entry.id === player.details?.id;
  const open = (): void => {
    if (isGroup()) groups.commands.open(props.entry.id);
    else profile.open(props.entry.id);
  };
  return (
    <button class={styles['row']} type="button" aria-current={isOwn() ? 'true' : undefined} onClick={open}>
      <b class={styles['rank']}>{props.entry.rank}</b>
      <span class={styles['picture']}>
        <Show
          when={isGroup()}
          fallback={
            <Loading>
              <SpeakerFace speaker={{ figure: props.entry.figure, kind: 'player' }} loadPortrait={loadPortrait} />
            </Loading>
          }
        >
          <GroupBadgeImage code={props.entry.figure} loadBadgeImage={groups.loadBadgeImage} />
        </Show>
      </span>
      <span class={styles['name']}>{props.entry.name}</span>
      <b>{props.entry.score.toLocaleString()}</b>
    </button>
  );
};
