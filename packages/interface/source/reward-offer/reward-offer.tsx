import type { Reward, RewardStatus } from '@volt/world';
import { createMemo, For, Match, Show, Switch } from 'solid-js';
import { createConfirmation } from '../create-confirmation.ts';
import type { RewardDescriber } from '../load-reward-describer.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { RewardImage } from '../reward-image/reward-image.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './reward-offer.module.css';

interface RewardOfferProps {
  readonly rewards: readonly Reward[];
  readonly status: RewardStatus;
  readonly controls: Pick<ProgressControls, 'loadRewardDescriber'>;
  readonly onClaim?: () => void;
}

const countReward = (reward: Reward): number => ('amount' in reward ? reward.amount : 1);

export const RewardOffer = (props: RewardOfferProps) => {
  const describe = createMemo((): Promise<RewardDescriber> => props.controls.loadRewardDescriber(props.rewards));
  const readText = useWindowTexts();
  const claim = createConfirmation('');
  const titles = () => props.rewards.map((reward) => describe()(reward).title).join(', ');
  return (
    <span class={styles['offer']} data-status={props.status}>
      <span class={styles['rewards']}>
        <For each={props.rewards}>
          {(reward) => (
            <span class={styles['reward']}>
              <Show when={countReward(reward) > 1}>{countReward(reward).toLocaleString()}</Show>
              <RewardImage reward={reward} describe={describe()} isSmall />
            </span>
          )}
        </For>
      </span>
      <Switch>
        <Match when={props.status === 'ready'}>
          <PushButton
            label={`${readText('generic.claim')}: ${titles()}`}
            isDisabled={claim.stage() === 'waiting'}
            onPress={() => claim.send(() => props.onClaim?.())}
          >
            {readText('generic.claim')}
          </PushButton>
        </Match>
        <Match when={props.status === 'claimed'}>
          <span class={styles['claimed']}>✓ {readText('dailytasks.claimed')}</span>
        </Match>
      </Switch>
    </span>
  );
};
