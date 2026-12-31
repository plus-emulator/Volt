import { For, Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import boxStyles from './track-box.module.css';
import styles from './track-prizes.module.css';

const TierGround = () => (
  <>
    <span class={[boxStyles['box'], styles['tierGround']]} />
    <span class={[boxStyles['box'], styles['tierName']]} />
    <span class={styles['tierPicture']} />
  </>
);

export const PrizeTiers = (props: { readonly hasPremium: boolean }) => {
  const text = useWindowTexts();
  return (
    <>
      <div class={[styles['tier'], styles['free']]}>
        <TierGround />
        <span class={styles['tierTitle']}>{text('reward_track.rewards.free')}</span>
      </div>
      <Show when={props.hasPremium}>
        <div class={[styles['tier'], styles['premium']]}>
          <TierGround />
          <span class={styles['tierTitle']}>{text('reward_track.rewards.premium')}</span>
          <span class={styles['tierNote']}>{text('reward_track.rewards.premium.info')}</span>
        </div>
      </Show>
    </>
  );
};

interface PrizePointsProps {
  readonly points: readonly number[];
  readonly reachedPoints: number;
  readonly place: (points: number) => number;
}

export const PrizePoints = (props: PrizePointsProps) => (
  <ol class={styles['points']} aria-hidden="true">
    <For each={props.points}>
      {(points) => (
        <li style={{ '--place': props.place(points) }} data-is-reached={props.reachedPoints >= points ? '' : undefined}>
          {points}
        </li>
      )}
    </For>
  </ol>
);
