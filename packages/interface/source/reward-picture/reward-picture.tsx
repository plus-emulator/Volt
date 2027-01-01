import type { Reward } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { findCurrency } from '../currency.ts';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import type { RewardDescriber } from '../load-reward-describer.ts';
import { loadPanelArt } from '../panel-art.ts';
import styles from './reward-picture.module.css';

interface RewardPictureProps {
  readonly reward: Reward;
  readonly describe: RewardDescriber;
}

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
        <Match when={props.reward.kind === 'currency' && findCurrency(props.reward.pointsType)}>
          {(currency) => <ArtIcon name={`reward-${currency().name}`} title={description().title} />}
        </Match>
      </Switch>
    </span>
  );
};
