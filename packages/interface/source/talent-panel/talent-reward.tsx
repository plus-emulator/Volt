import type { TalentLevel } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import { TalentProduct } from '../talent-product/talent-product.tsx';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import cardStyles from './talent-card.module.css';
import styles from './talent-reward.module.css';

interface TalentRewardProps {
  readonly level: TalentLevel;
  readonly controls: Pick<HotelControls, 'locateImage' | 'progress'>;
}

export const TalentReward = (props: TalentRewardProps) => {
  const text = useWindowTexts();
  const describer = createMemo(() => props.controls.progress.loadDescriber());
  return (
    <div class={[cardStyles['card'], styles['reward']]}>
      <Show when={props.level.status === 'finished'}>
        <small>{text('talent.track.common.unlocked')}</small>
        <span class={cardStyles['check']} />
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
              <Show
                when={props.level.status === 'finished'}
                fallback={<span class={[cardStyles['picture'], cardStyles['lock']]} />}
              >
                <HotelPicture
                  class={cardStyles['picture']}
                  url={props.controls.locateImage(`perk/${encodeURIComponent(perk)}.png`)}
                />
              </Show>
              <b>{describer()(`perk.${perk}`).title}</b>
              <span class={styles['perkText']}>{describer()(`perk.${perk}`).text}</span>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
};
