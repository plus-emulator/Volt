import { LookButton, type PluginApi } from '@volt/plugin-api';
import { Match, Switch } from 'solid-js';
import type { PassTrack, TierView } from '../generated/messages.ts';
import type { SeasonPass } from '../season-pass.ts';
import { PadlockSign, TickSign } from '../state-sign/state-sign.tsx';
import type { RewardState } from '../tier-rules.ts';
import styles from './reward-card.module.css';

interface RewardCommandProps {
  readonly state: RewardState;
  readonly tier: TierView;
  readonly track: PassTrack;
  readonly pass: SeasonPass;
  readonly hotel: PluginApi;
}

export const RewardCommand = (props: RewardCommandProps) => {
  const { text } = props.hotel;
  return (
    <Switch
      fallback={
        <span class={styles['sign']} title={text('xp', { xp: props.tier.xpNeeded.toLocaleString() })}>
          <PadlockSign />
        </span>
      }
    >
      <Match when={props.state === 'ready'}>
        <span class={styles['claim']}>
          <LookButton
            look="plain"
            isDisabled={props.pass.isBusy()}
            onPress={() => props.pass.claim(props.tier.level, props.track)}
          >
            {text('reward.ready')}
          </LookButton>
        </span>
      </Match>
      <Match when={props.state === 'claimed'}>
        <span class={styles['sign']} title={text('reward.claimed')}>
          <TickSign />
        </span>
      </Match>
      <Match when={props.state === 'locked'}>
        <button
          type="button"
          title={text('reward.locked')}
          disabled={props.pass.isBusy()}
          onClick={props.pass.unlockGoldReward}
        >
          <span class={styles['sign']}>
            <PadlockSign />
          </span>
        </button>
      </Match>
    </Switch>
  );
};
