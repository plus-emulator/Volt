import type { RewardTrack } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { PremiumCard } from './premium-card.tsx';
import styles from './reward-track.module.css';
import type { SectionProps } from './section-props.ts';
import { SectionWindow } from './section-window.tsx';
import { TrackPrizes } from './track-prizes.tsx';
import { TrackProfile } from './track-profile.tsx';
import { TrackTasks } from './track-tasks.tsx';

const TRACK_RULES: WindowRules = { size: [1103, 722], place: ['center', 20] };

export const TrackSection = (props: SectionProps) => {
  loadPanelArt('reward-track');
  const { loadDescriber, progress } = props.controls;
  const text = useWindowTexts();
  const tracks = followSource(progress, ({ rewardTracks }) => rewardTracks);
  const describer = createMemo(() => loadDescriber());
  const [isUpgrading, setIsUpgrading] = createSignal(false);
  const shown = (): RewardTrack | undefined => tracks().get(props.section ?? '') ?? tracks().values().next().value;
  return (
    <SectionWindow title={text('reward_track.title')} rules={TRACK_RULES} frame="track-blue" onClose={props.onClose}>
      <Show when={shown()} fallback={<p>There are no reward tracks now.</p>}>
        {(track) => (
          <div class={styles['track']}>
            <header class={styles['header']}>
              <TrackProfile
                track={track()}
                description={describer()(`reward_track.${track().id}`)}
                controls={props.controls}
              />
              <TrackPrizes track={track()} controls={props.controls} onUpgrade={() => setIsUpgrading(true)} />
            </header>
            <TrackTasks track={track()} describe={describer()} onUpgrade={() => setIsUpgrading(true)} />
            <Show when={isUpgrading()}>
              <PremiumCard track={track()} controls={props.controls} onClose={() => setIsUpgrading(false)} />
            </Show>
          </div>
        )}
      </Show>
    </SectionWindow>
  );
};
