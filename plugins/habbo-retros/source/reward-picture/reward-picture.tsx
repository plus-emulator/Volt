import type { RewardDescriber } from '@volt/plugin-api';
import type { RewardLine } from '../generated/messages.ts';
import { readReward } from '../read-reward.ts';
import { ZoomedPicture } from '../zoomed-picture/zoomed-picture.tsx';

interface RewardPictureProps {
  readonly reward: RewardLine;
  readonly room: number;
  readonly describe: RewardDescriber;
}

export const RewardPicture = (props: RewardPictureProps) => (
  <ZoomedPicture
    url={props.describe(readReward(props.reward)).iconUrl}
    room={props.room}
    largestFactor={props.reward.kind === 'Currency' ? 4 : 2}
  />
);
