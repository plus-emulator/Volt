import type { PluginApi, RewardDescriber } from '@volt/plugin-api';
import { For } from 'solid-js';
import type { StateMessage, TierView } from '../generated/messages.ts';
import { RewardCard } from '../reward-card/reward-card.tsx';
import type { SeasonPass } from '../season-pass.ts';
import { TRACKS } from '../tier-rules.ts';
import styles from './tier-column.module.css';

interface TierColumnProps {
  readonly tier: TierView;
  readonly position: number;
  readonly progress: StateMessage;
  readonly pass: SeasonPass;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
}

export const TierColumn = (props: TierColumnProps) => (
  <div class={styles['column']} style={{ 'grid-column': props.position }}>
    <span
      class={styles['level']}
      data-current={props.tier.level === props.progress.level ? '' : undefined}
      title={props.hotel.text('xp', { xp: props.tier.xpNeeded.toLocaleString() })}
    >
      {props.hotel.text('tier', { level: props.tier.level })}
    </span>
    <For each={TRACKS}>{(track) => <RewardCard {...props} track={track} />}</For>
  </div>
);
