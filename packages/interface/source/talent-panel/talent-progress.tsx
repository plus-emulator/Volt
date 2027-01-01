import type { TalentLevel, TalentTrackName } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './talent-progress.module.css';

interface TalentProgressProps {
  readonly trackName: TalentTrackName;
  readonly levels: readonly TalentLevel[];
  readonly openIndex: number;
  readonly controls: Pick<HotelControls, 'player' | 'progress'>;
  readonly onShowLevel: (index: number) => void;
}

const measureLevel = ({ tasks }: TalentLevel): number =>
  tasks.length === 0 ? 0 : tasks.filter(({ status }) => status === 'finished').length / tasks.length;

const END_WIDTH = 40;

const findPressedLevel = (
  { clientX, currentTarget, detail }: MouseEvent & { readonly currentTarget: HTMLElement },
  index: number,
  levelCount: number,
): number => {
  const bar = currentTarget.parentElement?.getBoundingClientRect();
  if (!bar || detail === 0) return index;
  if (clientX - bar.left < END_WIDTH) return 0;
  return bar.right - clientX < END_WIDTH ? levelCount : index;
};

export const TalentProgress = (props: TalentProgressProps) => {
  const text = useWindowTexts();
  const figure = followSource(props.controls.player, ({ details }) => details?.figure);
  const progress = (): number => {
    const open = props.levels[props.openIndex];
    return open ? Math.min(1, (props.openIndex + measureLevel(open)) / props.levels.length) : 0;
  };
  const describer = createMemo(() => props.controls.progress.loadDescriber());
  return (
    <div class={styles['progress']} style={{ '--progress': progress() }}>
      <strong>{text(`talent.track.${props.trackName}.progress.title`)}</strong>
      <span class={styles['bar']}>
        <For each={props.levels} keyed={({ level }) => level}>
          {(level, index) => (
            <button
              type="button"
              data-is-reached={index() / props.levels.length < progress() ? '' : undefined}
              onClick={(event) => props.onShowLevel(findPressedLevel(event, index(), props.levels.length))}
            >
              {describer()(`talent.track.${props.trackName}.level.${level().level}`).title}
            </button>
          )}
        </For>
      </span>
      <span class={styles['needle']}>
        <Show when={figure()}>{(ownFigure) => <SpeakerFace speaker={{ figure: ownFigure(), kind: 'player' }} />}</Show>
        <span class={styles['here']}>{text('talent.track.common.progress.position')}</span>
      </span>
    </div>
  );
};
