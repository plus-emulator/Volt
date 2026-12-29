import { createMemo, For, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import styles from './progress-panel.module.css';
import type { SectionProps } from './section-props.ts';
import { TalentLevelCard } from './talent-level-card.tsx';

export const TalentSection = (props: SectionProps) => {
  const { commands, loadDescriber, progress } = props.controls;
  const tracks = followSource(progress, ({ talentTracks }) => talentTracks);
  const describer = createMemo(() => loadDescriber());
  const levels = () =>
    Array.from(tracks(), ([trackName, listed]) => listed.map((level) => ({ trackName, level }))).flat();
  onSettled(commands.requestTalentTracks);
  return (
    <div class={styles['rows']}>
      <For each={levels()} fallback={<p>There are no talent tracks now.</p>}>
        {({ level, trackName }) => (
          <TalentLevelCard
            level={level}
            description={describer()(`talent.track.${trackName}.level.${level.level}`)}
            controls={props.controls}
          />
        )}
      </For>
    </div>
  );
};
