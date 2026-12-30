import type { RewardTrack } from '@volt/world';
import { Loading, Show, useContext } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PainterProvider } from '../painters.ts';
import type { ProgressControls, ProgressText } from '../progress-controls.ts';
import { TurnedFigureImage } from '../turned-figure-image/turned-figure-image.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './reward-track.module.css';

interface TrackProfileProps {
  readonly track: RewardTrack;
  readonly description: ProgressText;
  readonly controls: ProgressControls;
}

const AVATAR_DIRECTION = 2;

export const TrackProfile = (props: TrackProfileProps) => {
  const { loadTurnedFigure } = useContext(PainterProvider);
  const text = useWindowTexts();
  const figure = followSource(props.controls.player, ({ details }) => details?.figure);
  const claimedCount = () => props.track.rewards.filter(({ isClaimed }) => isClaimed).length;
  return (
    <div class={styles['profile']}>
      <span class={styles['avatar']}>
        <Loading>
          <Show when={figure()}>
            {(ownFigure) => (
              <TurnedFigureImage
                figure={ownFigure()}
                direction={AVATAR_DIRECTION}
                loadTurnedFigure={loadTurnedFigure}
              />
            )}
          </Show>
        </Loading>
      </span>
      <div class={styles['about']}>
        <strong class={styles['name']}>{props.description.title}</strong>
        <span>{props.description.text}</span>
        <small>{props.description.hint}</small>
      </div>
      <div class={styles['total']}>
        <span class={styles['points']}>{props.track.points}</span>
        <span>{text('reward_track.profile.points_collected')}</span>
      </div>
      <span class={styles['collected']}>
        {text('reward_track.profile.rewards_collected', {
          progress: claimedCount(),
          total: props.track.rewards.length,
        })}
      </span>
    </div>
  );
};
