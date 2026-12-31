import type { TalentLevel } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import type { ProgressControls } from '../progress-controls.ts';
import { TalentProduct } from '../talent-product/talent-product.tsx';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './talent-reward.module.css';

interface TalentRewardProps {
  readonly level: TalentLevel;
  readonly controls: ProgressControls;
}

export const TalentReward = (props: TalentRewardProps) => {
  const text = useWindowTexts();
  const describer = createMemo(() => props.controls.loadDescriber());
  return (
    <div class={styles['reward']}>
      <Show when={props.level.status === 'finished'}>
        <small>{text('talent.track.common.unlocked')}</small>
      </Show>
      <ul class={[styles['rewards'], scrollStyles['thin']]}>
        <For each={props.level.rewards}>
          {(reward) => (
            <li>
              <span class={styles['slot']} data-is-club={reward.clubDays > 0 ? '' : undefined}>
                <TalentProduct reward={reward} locateImage={props.controls.locateImage} />
              </span>
            </li>
          )}
        </For>
        <For each={props.level.perks}>
          {(perk) => (
            <li class={styles['perk']}>
              <b>{describer()(`perk.${perk}`).title}</b>
              {describer()(`perk.${perk}`).text}
            </li>
          )}
        </For>
      </ul>
    </div>
  );
};
