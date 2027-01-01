import type { RewardTrack } from '@volt/world';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { Frame } from '../panel/frames.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { PremiumCard } from './premium-card.tsx';
import styles from './reward-track.module.css';
import type { ProgressPanelProps } from '../progress-window/progress-panel-props.ts';
import { ProgressWindow } from '../progress-window/progress-window.tsx';
import { TrackPrizes } from './track-prizes.tsx';
import { TrackProfile } from './track-profile.tsx';
import { TrackTasks } from './track-tasks.tsx';

const TRACK_RULES: WindowRules = { size: [1103, 722], place: 'center', margins: [44, 12, 11] };

const THEME_FRAMES: Readonly<Record<RewardTrack['theme'], Frame>> = {
  blue: 'track-blue',
  orange: 'track-orange',
  forest_green: 'track-forest-green',
  red: 'track-red',
  cyan: 'track-cyan',
};

export const RewardTrackPanel = (props: ProgressPanelProps) => {
  loadPanelArt('reward-track');
  const { loadDescriber, progress } = props.controls.progress;
  const text = useWindowTexts();
  const tracks = followSource(progress, ({ rewardTracks }) => rewardTracks);
  const describer = createMemo(() => loadDescriber());
  const [upgradingId, setUpgradingId] = createSignal<string>();
  const shown = (): RewardTrack | undefined => tracks().get(props.section ?? '') ?? tracks().values().next().value;
  const listed = () => [shown()].filter((track) => track !== undefined);
  return (
    <ProgressWindow
      title={text('reward_track.title')}
      rules={TRACK_RULES}
      frame={THEME_FRAMES[shown()?.theme ?? 'blue']}
      onClose={props.onClose}
    >
      <For each={listed()} keyed={({ id }) => id} fallback={<p>There are no reward tracks now.</p>}>
        {(track) => (
          <div class={styles['track']} data-theme={track().theme}>
            <header class={styles['header']}>
              <TrackProfile
                track={track()}
                description={describer()(`reward_track.${track().id}`)}
                controls={props.controls}
              />
              <TrackPrizes
                track={track()}
                controls={props.controls.progress}
                onUpgrade={() => setUpgradingId(track().id)}
              />
            </header>
            <TrackTasks track={track()} describe={describer()} onUpgrade={() => setUpgradingId(track().id)} />
            <Show when={upgradingId() === track().id}>
              <PremiumCard
                track={track()}
                controls={props.controls.progress}
                onClose={() => setUpgradingId(undefined)}
              />
            </Show>
          </div>
        )}
      </For>
    </ProgressWindow>
  );
};
