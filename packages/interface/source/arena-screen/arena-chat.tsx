import type { Snowstorm } from '@volt/world';
import { createSignal, For, Loading } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './arena-chat.module.css';

interface ArenaChatProps {
  readonly snowstorm: Snowstorm;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onSay: (text: string) => void;
}

const LONGEST_SPEECH = 100;

export const ArenaChat = (props: ArenaChatProps) => {
  const speeches = followSource(props.snowstorm, (source) => source.speeches);
  const [text, setText] = createSignal('');
  const say = (): void => {
    if (text().trim() === '') return;
    props.onSay(text().trim());
    setText('');
  };
  return (
    <div class={styles['chat']}>
      <ul class={styles['speeches']} aria-live="polite">
        <For each={speeches()}>
          {(speech) => (
            <li class={styles['speech']} data-team={speech.speaker.team}>
              <span class={styles['face']}>
                <Loading>
                  <SpeakerFace
                    speaker={{ figure: speech.speaker.figure, kind: 'player' }}
                    loadPortrait={props.loadPortrait}
                  />
                </Loading>
              </span>
              <span>
                <b>{speech.speaker.name}:</b> {speech.text}
              </span>
            </li>
          )}
        </For>
      </ul>
      <TextField
        type="text"
        label="Click here to chat…"
        text={text()}
        longestText={LONGEST_SPEECH}
        onInput={setText}
        onEnter={say}
      />
    </div>
  );
};
