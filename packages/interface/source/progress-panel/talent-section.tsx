import { createMemo, For, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import styles from './progress-panel.module.css';
import type { SectionProps } from './section-props.ts';
import { TalentLevelCard } from './talent-level-card.tsx';

export const TalentSection = (props: SectionProps) => {
  const { commands, loadDescriber, progress } = props.controls;
  const tracks = followSource(progress, ({ talentTracks }) => talentTracks);
  const describer = createMemo(() => loadDescriber());
  const trackNames = () => [...tracks()].filter(([, levels]) => levels.length > 0).map(([trackName]) => trackName);
  onSettled(commands.requestTalentTracks);
  return (
    <div class={styles['rows']}>
      <For each={trackNames()} fallback={<p>There are no talent tracks now.</p>}>
        {(trackName) => (
          <For each={tracks().get(trackName)} keyed={({ level }) => level}>
            {(level) => (
              <TalentLevelCard
                level={level()}
                description={describer()(`talent.track.${trackName}.level.${level().level}`)}
                controls={props.controls}
              />
            )}
          </For>
        )}
      </For>
    </div>
  );
};
