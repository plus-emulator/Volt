import type { RewardTrack } from '@volt/world';
import type { HotelControls } from '../hotel-controls.ts';
import { OwnFigure } from '../own-figure/own-figure.tsx';
import type { ProgressText } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import boxStyles from './track-box.module.css';
import styles from './track-profile.module.css';

interface TrackProfileProps {
  readonly track: RewardTrack;
  readonly description: ProgressText;
  readonly controls: Pick<HotelControls, 'player'>;
}

const AVATAR_DIRECTION = 2;

export const TrackProfile = (props: TrackProfileProps) => {
  const text = useWindowTexts();
  const claimedCount = () => props.track.rewards.filter(({ isClaimed }) => isClaimed).length;
  return (
    <div class={styles['profile']}>
      <span class={[boxStyles['box'], styles['ground']]} />
      <span class={styles['bulge']} />
      <span class={styles['avatar']}>
        <OwnFigure player={props.controls.player} direction={AVATAR_DIRECTION} />
      </span>
      <div class={styles['about']}>
        <strong class={styles['name']}>{props.description.title}</strong>
        <span>{props.description.text}</span>
        <span>{props.description.hint}</span>
      </div>
      <div class={[boxStyles['box'], styles['total']]}>
        <span class={styles['points']}>{props.track.points}</span>
        <span>{text('reward_track.profile.points_collected')}</span>
      </div>
      <span class={styles['collected']}>
        <span class={boxStyles['check']} />
        {text('reward_track.profile.rewards_collected', {
          progress: claimedCount(),
          total: props.track.rewards.length,
        })}
      </span>
    </div>
  );
};
