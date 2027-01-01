import { loadPanelArt, type PluginApi, type RewardDescriber } from '@volt/plugin-api';
import { For, Show } from 'solid-js';
import type { SeasonMessage, StateMessage } from '../generated/messages.ts';
import { PassTicket } from '../pass-ticket/pass-ticket.tsx';
import type { SeasonPass } from '../season-pass.ts';
import { TickSign } from '../state-sign/state-sign.tsx';
import { TierColumn } from '../tier-column/tier-column.tsx';
import { TierPages } from '../tier-pages/tier-pages.tsx';
import { findStartColumn, TRACKS } from '../tier-rules.ts';
import { createTierScroll } from './create-tier-scroll.ts';
import styles from './tier-track.module.css';

interface TierTrackProps {
  readonly season: SeasonMessage;
  readonly progress: StateMessage;
  readonly pass: SeasonPass;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
}

const TIERS_BEFORE = 6;
const TIERS_AFTER = 12;

const turnWheel = (event: WheelEvent & { readonly currentTarget: Element }): void => {
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
  event.preventDefault();
  event.currentTarget.scrollBy({ left: event.deltaY });
};

const TrackLabels = (props: Pick<TierTrackProps, 'hotel' | 'progress'>) => (
  <For each={TRACKS}>
    {(track) => (
      <strong class={styles['label']} data-track={track}>
        <PassTicket track={track} width={64} />
        {props.hotel.text(`track.${track}`)}
        <Show when={track === 'Gold' && props.progress.goldPass}>
          <span class={styles['active']}>
            <TickSign />
            {props.hotel.text('gold.active')}
          </span>
        </Show>
      </strong>
    )}
  </For>
);

export const TierTrack = (props: TierTrackProps) => {
  loadPanelArt('reward-pictures');
  const scroll = createTierScroll(
    () => props.season.tiers.length,
    (shownCount) => findStartColumn(props.season, props.progress, shownCount),
  );
  const shownTiers = () =>
    props.season.tiers.slice(Math.max(0, scroll.firstShown() - TIERS_BEFORE), scroll.firstShown() + TIERS_AFTER);

  return (
    <div class={styles['track']}>
      <span class={styles['corner']} />
      <TrackLabels {...props} />
      <div ref={scroll.attach} class={styles['scroller']} onScroll={scroll.follow} onWheel={turnWheel}>
        <div class={styles['tiers']} style={{ '--tiers': props.season.tiers.length }}>
          <For each={shownTiers()}>
            {(tier) => <TierColumn {...props} tier={tier} position={props.season.tiers.indexOf(tier) + 1} />}
          </For>
        </div>
      </div>
      <TierPages
        canGoBack={scroll.firstShown() > 0}
        canGoOn={scroll.firstShown() + scroll.shownCount() < props.season.tiers.length}
        hotel={props.hotel}
        onTurn={scroll.turnPage}
      />
    </div>
  );
};
