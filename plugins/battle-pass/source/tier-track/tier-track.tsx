import type { PluginApi, RewardDescriber } from '@volt/plugin-api';
import { createSignal, For, onSettled } from 'solid-js';
import type { SeasonMessage, StateMessage } from '../generated/messages.ts';
import type { SeasonPass } from '../season-pass.ts';
import { TierColumn } from '../tier-column/tier-column.tsx';
import { TierPages } from '../tier-pages/tier-pages.tsx';
import { findStartColumn, measureReachedColumns, TRACKS } from '../tier-rules.ts';
import styles from './tier-track.module.css';

interface TierTrackProps {
  readonly season: SeasonMessage;
  readonly progress: StateMessage;
  readonly pass: SeasonPass;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
}

const MOST_SHOWN_TIERS = 12;

const turnWheel = (event: WheelEvent & { readonly currentTarget: Element }): void => {
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
  event.preventDefault();
  event.currentTarget.scrollBy({ left: event.deltaY });
};

export const TierTrack = (props: TierTrackProps) => {
  const [scroller, setScroller] = createSignal<HTMLDivElement | undefined>(undefined, { ownedWrite: true });
  const [firstShown, setFirstShown] = createSignal(0);
  const shownTiers = () => props.season.tiers.slice(firstShown(), firstShown() + MOST_SHOWN_TIERS);
  const reachedColumns = () => measureReachedColumns(props.season, props.progress);

  onSettled(() => {
    const element = scroller();
    if (!element) return;
    const share = findStartColumn(props.season, props.progress) / props.season.tiers.length;
    element.scrollLeft = share * element.scrollWidth - element.clientWidth / 2;
  });

  return (
    <div class={styles['track']}>
      <For each={TRACKS}>
        {(track) => (
          <strong class={[styles['label'], track === 'Gold' ? styles['gold'] : styles['free']]}>
            {props.hotel.text(`track.${track}`)}
          </strong>
        )}
      </For>
      <div
        ref={setScroller}
        class={styles['scroller']}
        onScroll={({ currentTarget: { scrollLeft, scrollWidth } }) =>
          setFirstShown(Math.trunc((scrollLeft / scrollWidth) * props.season.tiers.length))
        }
        onWheel={turnWheel}
      >
        <div class={styles['tiers']} style={{ '--tiers': props.season.tiers.length, '--reached': reachedColumns() }}>
          <For each={shownTiers()}>
            {(tier) => <TierColumn {...props} tier={tier} position={props.season.tiers.indexOf(tier) + 1} />}
          </For>
        </div>
      </div>
      <TierPages scroller={scroller()} hotel={props.hotel} />
    </div>
  );
};
