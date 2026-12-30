import type { TalentLevel } from '@volt/world';
import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './talent-section.module.css';
import type { TrackName } from './talent-section.tsx';

interface TalentProgressProps {
  readonly trackName: TrackName;
  readonly levels: readonly TalentLevel[];
  readonly controls: ProgressControls;
}

const measureLevel = ({ tasks }: TalentLevel): number =>
  tasks.length === 0 ? 0 : tasks.filter(({ status }) => status === 'finished').length / tasks.length;

const measureProgress = (levels: readonly TalentLevel[]): number => {
  const openIndex = Math.max(
    0,
    levels.findLastIndex(({ status }) => status === 'open'),
  );
  const open = levels[openIndex];
  return open ? Math.min(1, (openIndex + measureLevel(open)) / levels.length) : 0;
};

export const TalentProgress = (props: TalentProgressProps) => {
  const text = useWindowTexts();
  const figure = followSource(props.controls.player, ({ details }) => details?.figure);
  const progress = () => measureProgress(props.levels);
  const dividers = () => Array.from({ length: Math.max(0, props.levels.length - 1) }, (_unused, index) => index + 1);
  return (
    <div class={styles['progress']} style={{ '--progress': progress() }}>
      <strong>{text(`talent.track.${props.trackName}.progress.title`)}</strong>
      <span class={styles['bar']} />
      <For each={dividers()} keyed={false}>
        {(place) => (
          <span
            class={styles['divider']}
            data-is-reached={place() / props.levels.length < progress() ? '' : undefined}
            style={{ '--place': place() / props.levels.length }}
          />
        )}
      </For>
      <span class={styles['needle']}>
        <Show when={figure()}>{(ownFigure) => <SpeakerFace speaker={{ figure: ownFigure(), kind: 'player' }} />}</Show>
      </span>
      <span class={styles['here']}>{text('talent.track.common.progress.position')}</span>
    </div>
  );
};
