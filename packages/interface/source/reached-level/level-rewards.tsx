import type { ReachedLevel } from '@volt/world';
import { For, Show } from 'solid-js';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import type { ProgressControls, ProgressDescriber } from '../progress-controls.ts';
import { TalentProduct } from '../talent-product/talent-product.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './reached-level-window.module.css';

interface LevelRewardsProps {
  readonly reached: ReachedLevel;
  readonly describe: ProgressDescriber;
  readonly locateImage: ProgressControls['locateImage'];
}

export const LevelRewards = (props: LevelRewardsProps) => {
  const text = useWindowTexts();
  const hasRewards = () => props.reached.perks.length + props.reached.rewards.length > 0;
  return (
    <Show when={hasRewards()}>
      <div class={styles['rewards']}>
        <strong>{text('talent.track.common.levelup.rewards')}</strong>
        <ul>
          <For each={props.reached.perks}>
            {(perk) => (
              <li>
                <HotelPicture url={props.locateImage(`perk/${encodeURIComponent(perk)}.png`)} />
                <span>{props.describe(`perk.${perk}`).title}</span>
              </li>
            )}
          </For>
          <For each={props.reached.rewards}>
            {(reward) => (
              <li>
                <TalentProduct reward={reward} locateImage={props.locateImage} />
              </li>
            )}
          </For>
        </ul>
      </div>
    </Show>
  );
};
