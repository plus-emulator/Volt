import type { EarningSource, Reward } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';
import styles from './earning-row.module.css';

interface EarningRowProps {
  readonly source: EarningSource;
  readonly title: string;
  readonly rewards: readonly Reward[];
  readonly controls: ProgressControls;
}

export const EarningRow = (props: EarningRowProps) => (
  <article class={styles['row']}>
    <strong class={styles['source']}>
      <ArtIcon name={`earning-${props.source}`} title="" />
      {props.title}
    </strong>
    <span class={styles['amounts']}>
      <RewardOffer rewards={props.rewards} status="ahead" controls={props.controls} />
    </span>
    <PushButton
      label={`Claim ${props.title}`}
      isDisabled={props.rewards.length === 0}
      onPress={() => props.controls.commands.claimEarnings(props.source)}
    >
      Claim
    </PushButton>
  </article>
);
