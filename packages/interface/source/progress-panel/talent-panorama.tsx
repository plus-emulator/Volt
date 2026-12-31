import type { TalentLevel, TalentTask, TalentTrackName } from '@volt/world';
import { For } from 'solid-js';
import type { ProgressControls } from '../progress-controls.ts';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { TalentBeginning } from './talent-beginning.tsx';
import { TalentLevelCard } from './talent-level-card.tsx';
import styles from './talent-section.module.css';

interface TalentPanoramaProps {
  readonly trackName: TalentTrackName;
  readonly levels: readonly TalentLevel[];
  readonly controls: ProgressControls;
  readonly onReady: (panorama: HTMLElement) => void;
  readonly onChoose: (task: TalentTask) => void;
  readonly onShowCitizenship: () => void;
}

export const TalentPanorama = (props: TalentPanoramaProps) => (
  <div class={styles['scene']}>
    <ol ref={(panorama) => props.onReady(panorama)} class={[styles['panorama'], scrollStyles['thin']]}>
      <TalentBeginning
        trackName={props.trackName}
        player={props.controls.player}
        onShowCitizenship={props.onShowCitizenship}
      />
      <For each={props.levels} keyed={({ level }) => level}>
        {(level) => (
          <TalentLevelCard
            trackName={props.trackName}
            level={level()}
            controls={props.controls}
            onChoose={props.onChoose}
          />
        )}
      </For>
    </ol>
  </div>
);
