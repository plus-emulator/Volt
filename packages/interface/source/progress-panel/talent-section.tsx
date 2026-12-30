import type { TalentLevel } from '@volt/world';
import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { SectionProps } from './section-props.ts';
import { SectionWindow } from './section-window.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { TalentLevelCard } from './talent-level-card.tsx';
import styles from './talent-section.module.css';

export type TrackName = 'citizenship' | 'helper';

const TRACKS: readonly { readonly name: TrackName; readonly letter: string }[] = [
  { name: 'citizenship', letter: 'C' },
  { name: 'helper', letter: 'H' },
];

const TALENT_RULES: WindowRules = { size: [1000, 'auto'], place: ['center', 20] };

const measureProgress = (levels: readonly TalentLevel[]): number => {
  const finished = levels.filter(({ status }) => status === 'finished').length;
  return levels.length === 0 ? 0 : finished / levels.length;
};

export const TalentSection = (props: SectionProps) => {
  const { commands, progress } = props.controls;
  const text = useWindowTexts();
  const tracks = followSource(progress, ({ talentTracks }) => talentTracks);
  const [trackName, setTrackName] = createSignal<TrackName>('citizenship');
  const levels = createMemo(() => tracks().get(trackName()) ?? []);
  const hasLevels = () => [...tracks().values()].some((listed) => listed.length > 0);
  onSettled(commands.requestTalentTracks);
  return (
    <SectionWindow title={text('widget.memenu.talents')} rules={TALENT_RULES} onClose={props.onClose}>
      <Show when={hasLevels()} fallback={<p>There are no talent tracks now.</p>}>
        <div class={styles['talents']} style={{ '--progress': measureProgress(levels()) }}>
          <header class={styles['heading']}>
            <small>{text(`talent.track.${trackName()}.frame.subtitle`)}</small>
            <strong>{text(`talent.track.${trackName()}.frame.title`)}</strong>
          </header>
          <div class={styles['tracks']}>
            <For each={TRACKS}>
              {({ letter, name }) => (
                <button
                  type="button"
                  aria-pressed={name === trackName() ? 'true' : 'false'}
                  onClick={() => setTrackName(name)}
                >
                  {letter}
                </button>
              )}
            </For>
          </div>
          <ol class={styles['panorama']}>
            <For each={levels()} keyed={({ level }) => level}>
              {(level) => <TalentLevelCard trackName={trackName()} level={level()} controls={props.controls} />}
            </For>
          </ol>
          <div class={styles['progress']}>
            <strong>{text(`talent.track.${trackName()}.progress.title`)}</strong>
            <span class={styles['bar']} />
            <span class={styles['here']}>{text('talent.track.common.progress.position')}</span>
          </div>
        </div>
      </Show>
    </SectionWindow>
  );
};
