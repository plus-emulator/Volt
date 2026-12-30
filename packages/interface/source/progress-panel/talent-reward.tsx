import type { Reward, TalentLevel } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import type { ProgressControls } from '../progress-controls.ts';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './talent-section.module.css';

interface TalentRewardProps {
  readonly level: TalentLevel;
  readonly controls: ProgressControls;
}

export const TalentReward = (props: TalentRewardProps) => {
  const text = useWindowTexts();
  const describer = createMemo(() => props.controls.loadDescriber());
  const findFurniture = createMemo(() => props.controls.loadFurnitureFinder());
  const rewards = createMemo(() =>
    props.level.furnitureNames.flatMap((className): readonly Reward[] => {
      const furniture = findFurniture()(className);
      return furniture ? [{ ...furniture, amount: 1 }] : [];
    }),
  );
  return (
    <div class={styles['reward']}>
      <Show when={props.level.status !== 'locked'}>
        <small>{text('talent.track.common.unlocked')}</small>
      </Show>
      <For each={props.level.perks}>
        {(perk) => (
          <p>
            <b>{describer()(`perk.${perk}`).title}</b> {describer()(`perk.${perk}`).text}
          </p>
        )}
      </For>
      <Show when={rewards().length > 0}>
        <RewardOffer
          rewards={rewards()}
          status={props.level.status === 'finished' ? 'claimed' : 'ahead'}
          controls={props.controls}
        />
      </Show>
    </div>
  );
};
