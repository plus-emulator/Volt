import type { TalentReward } from '@volt/world';
import { Show } from 'solid-js';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './talent-product.module.css';

interface TalentProductProps {
  readonly reward: TalentReward;
  readonly locateImage: ProgressControls['locateImage'];
}

const findProductPath = (code: string): string =>
  `talent/reward_product_${code.toLowerCase().replaceAll(/\W/g, '_')}.png`;

export const TalentProduct = (props: TalentProductProps) => {
  const text = useWindowTexts();
  return (
    <Show
      when={props.reward.clubDays > 0}
      fallback={<HotelPicture url={props.locateImage(findProductPath(props.reward.productCode))} />}
    >
      <b class={styles['club']}>{text('catalog.vip.item.header.days', { num_days: props.reward.clubDays })}</b>
    </Show>
  );
};
