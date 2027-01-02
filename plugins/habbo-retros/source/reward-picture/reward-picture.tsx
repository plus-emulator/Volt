import type { RewardDescriber } from '@volt/plugin-api';
import type { RewardLine } from '../generated/messages.ts';
import { readReward } from '../read-reward.ts';
import { ZoomedPicture } from '../zoomed-picture/zoomed-picture.tsx';
import styles from './reward-picture.module.css';

interface RewardPictureProps {
  readonly reward: RewardLine;
  readonly room: number;
  readonly describe: RewardDescriber;
}

const SMALL_ROOM = 32;

export const RewardPicture = (props: RewardPictureProps) => (
  <ZoomedPicture
    url={props.describe(readReward(props.reward)).iconUrl}
    room={props.room}
    largestFactor={props.reward.kind === 'Currency' ? 4 : 2}
  />
);

export const SmallRewardPicture = (props: Omit<RewardPictureProps, 'room'>) => (
  <span class={styles['small']}>
    <RewardPicture reward={props.reward} room={SMALL_ROOM} describe={props.describe} />
  </span>
);
