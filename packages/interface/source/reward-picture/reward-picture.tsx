import type { Reward } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { findPointsName } from '../currency.ts';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import type { RewardDescriber } from '../load-reward-describer.ts';
import { loadPanelArt } from '../panel-art.ts';
import styles from './reward-picture.module.css';

interface RewardPictureProps {
  readonly reward: Reward;
  readonly describe: RewardDescriber;
}

const DRAWN_CURRENCIES = new Set(['credits', 'duckets', 'diamonds', 'stars', 'snowflakes', 'letters', 'popsicles']);

const findDrawnCurrency = (reward: Reward): string | undefined => {
  const name = reward.kind === 'currency' ? findPointsName(reward.pointsType) : '';
  return DRAWN_CURRENCIES.has(name) ? name : undefined;
};

export const RewardPicture = (props: RewardPictureProps) => {
  loadPanelArt('reward-pictures');
  const description = () => props.describe(props.reward);
  return (
    <span class={styles['picture']} title={description().title}>
      <Switch
        fallback={
          <Show when={description().iconUrl} fallback={<ArtIcon name="reward-unknown" title={description().title} />}>
            {(iconUrl) => <img src={iconUrl()} alt="" decoding="async" />}
          </Show>
        }
      >
        <Match when={props.reward.kind === 'habbicon' && props.reward.habbiconId}>
          {(id) => <HabbiconImage habbiconId={id()} />}
        </Match>
        <Match when={findDrawnCurrency(props.reward)}>
          {(name) => <ArtIcon name={`reward-${name()}`} title={description().title} />}
        </Match>
      </Switch>
    </span>
  );
};
