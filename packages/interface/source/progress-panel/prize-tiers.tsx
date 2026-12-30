import { For, Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './track-prizes.module.css';

export const PrizeTiers = (props: { readonly hasPremium: boolean }) => {
  const text = useWindowTexts();
  return (
    <>
      <div class={[styles['tier'], styles['free']]}>
        <span class={styles['tierTitle']}>{text('reward_track.rewards.free')}</span>
      </div>
      <Show when={props.hasPremium}>
        <div class={[styles['tier'], styles['premium']]}>
          <span class={styles['tierTitle']}>{text('reward_track.rewards.premium')}</span>
          <span class={styles['tierNote']}>{text('reward_track.rewards.premium.info')}</span>
        </div>
      </Show>
    </>
  );
};

interface PrizePagesProps {
  readonly page: number;
  readonly pageCount: number;
  readonly waitingBefore: number;
  readonly waitingAfter: number;
  readonly onTurn: (page: number) => void;
}

export const PrizePages = (props: PrizePagesProps) => (
  <>
    <button
      class={[styles['turn'], styles['back']]}
      type="button"
      aria-label="Earlier rewards"
      disabled={props.page <= 0}
      onClick={() => props.onTurn(props.page - 1)}
    />
    <button
      class={[styles['turn'], styles['forward']]}
      type="button"
      aria-label="Later rewards"
      disabled={props.page >= props.pageCount - 1}
      onClick={() => props.onTurn(props.page + 1)}
    />
    <Show when={props.waitingBefore > 0}>
      <span class={[styles['waiting'], styles['before']]}>{props.waitingBefore}</span>
    </Show>
    <Show when={props.waitingAfter > 0}>
      <span class={[styles['waiting'], styles['after']]}>{props.waitingAfter}</span>
    </Show>
  </>
);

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
