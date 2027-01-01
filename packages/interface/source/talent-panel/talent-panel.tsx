import { TALENT_TRACK_NAMES, type TalentTrackName } from '@volt/world';
import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { ProgressPanelProps } from '../progress-window/progress-panel-props.ts';
import { ProgressWindow } from '../progress-window/progress-window.tsx';
import styles from './talent-panel.module.css';
import { TalentTrack } from './talent-track.tsx';

const TRACK_LETTERS: Readonly<Record<TalentTrackName, string>> = { citizenship: 'C', helper: 'H' };
const DESKTOP_BESIDE = 200;

export const TalentPanel = (props: ProgressPanelProps) => {
  const { commands, progress } = props.controls.progress;
  const text = useWindowTexts();
  const tracks = followSource(progress, ({ talentTracks }) => talentTracks);
  const rules: WindowRules = { size: [innerWidth - DESKTOP_BESIDE, 445], place: ['center', 40] };
  const [trackName, setTrackName] = createSignal<TalentTrackName>(
    () => TALENT_TRACK_NAMES.find((name) => name === props.section) ?? 'citizenship',
  );
  const sentTracks = createMemo(() => TALENT_TRACK_NAMES.filter((name) => (tracks().get(name)?.length ?? 0) > 0));
  onSettled(commands.requestTalentTracks);
  return (
    <ProgressWindow
      title={text(`talent.track.${trackName()}.frame.title`)}
      frame="modal"
      isModal
      rules={rules}
      onClose={props.onClose}
    >
      <Show when={sentTracks().length > 0} fallback={<p>There are no talent tracks now.</p>}>
        <small class={styles['subtitle']}>{text(`talent.track.${trackName()}.frame.subtitle`)}</small>
        <div class={styles['talents']}>
          <div class={styles['tracks']}>
            <For each={sentTracks().length > 1 ? sentTracks() : []}>
              {(name) => (
                <PushButton
                  label={text(`talent.track.${name}.frame.title`)}
                  isPressed={name === trackName()}
                  onPress={() => setTrackName(name)}
                >
                  {TRACK_LETTERS[name]}
                </PushButton>
              )}
            </For>
          </div>
          <TalentTrack
            trackName={trackName()}
            levels={tracks().get(trackName()) ?? []}
            controls={props.controls}
            links={props.links}
            onLeave={props.onClose}
            onShowCitizenship={() => setTrackName('citizenship')}
          />
        </div>
      </Show>
    </ProgressWindow>
  );
};
