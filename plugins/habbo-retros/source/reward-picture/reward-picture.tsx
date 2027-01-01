import type { RewardDescriber } from '@volt/plugin-api';
import { createSignal } from 'solid-js';
import type { RewardKind, RewardLine } from '../generated/messages.ts';
import { readReward } from '../read-reward.ts';
import styles from './reward-picture.module.css';

interface RewardPictureProps {
  readonly reward: RewardLine;
  readonly room: number;
  readonly describe: RewardDescriber;
}

const LARGEST_FACTORS: Readonly<Record<RewardKind, number>> = { Currency: 4, Furni: 2, Badge: 2, Effect: 2 };

const fitPicture = ({ naturalHeight, naturalWidth }: HTMLImageElement, room: number, largestFactor: number) => {
  const fittingFactor = Math.floor(room / Math.max(naturalWidth, naturalHeight));
  const factor = Math.max(1, Math.min(largestFactor, fittingFactor));
  return {
    factor,
    oddWidth: `${(naturalWidth * factor) % 2}px`,
    oddHeight: `${(naturalHeight * factor) % 2}px`,
  };
};

export const RewardPicture = (props: RewardPictureProps) => {
  const [fit, setFit] = createSignal<ReturnType<typeof fitPicture>>();
  return (
    <img
      class={styles['picture']}
      style={{
        visibility: fit() ? undefined : 'hidden',
        zoom: fit()?.factor,
        'padding-inline-end': fit()?.oddWidth,
        'padding-block-end': fit()?.oddHeight,
      }}
      src={props.describe(readReward(props.reward)).iconUrl}
      alt=""
      draggable="false"
      onLoad={({ currentTarget }) => setFit(fitPicture(currentTarget, props.room, LARGEST_FACTORS[props.reward.kind]))}
    />
  );
};
