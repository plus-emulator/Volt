import type { Snowstorm } from '@volt/world';
import { createSignal, For } from 'solid-js';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './arena-chat.module.css';

interface ArenaChatProps {
  readonly snowstorm: Snowstorm;
  readonly onSay: (text: string) => void;
}

const LONGEST_SPEECH = 100;

export const ArenaChat = (props: ArenaChatProps) => {
  const readText = useFirstRoomTexts();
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
                <SpeakerFace speaker={{ figure: speech.speaker.figure, kind: 'player' }} />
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
        label={readText('widgets.chatinput.default')}
        text={text()}
        longestText={LONGEST_SPEECH}
        onInput={setText}
        onEnter={say}
      />
    </div>
  );
};
