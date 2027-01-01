import type { TeamMember } from '@volt/world';
import { createSignal } from 'solid-js';
import type { FloatingWords } from '../chat-bubble/chat-bubble.tsx';
import { BubbleLog } from '../chat-log/bubble-log.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { TextField } from '../text-field/text-field.tsx';
import styles from './arena-chat.module.css';
import { RED_TEAM } from './teams.ts';

interface ArenaChatProps {
  readonly controls: Pick<SnowstormControls, 'preferences' | 'say' | 'snowstorm'>;
}

const LONGEST_SPEECH = 100;
const DISTANCE_FROM_MIDDLE = 300;
const BLUE_BUBBLE = 121;
const RED_BUBBLE = 120;

const describeSpeech = ({ figure, name, team }: TeamMember, text: string): FloatingWords => ({
  speaker: { figure, kind: 'player', name },
  text,
  volume: 'talk',
  bubbleStyle: team === RED_TEAM ? RED_BUBBLE : BLUE_BUBBLE,
  bubbleWidth: undefined,
  isNameHidden: false,
  audienceNumber: 0,
});

const findSpeakerCenter = (team: number): number =>
  document.documentElement.clientWidth / 2 + (team === RED_TEAM ? DISTANCE_FROM_MIDDLE : -DISTANCE_FROM_MIDDLE);

const SpeechField = (props: { readonly onSay: (text: string) => void }) => {
  const readText = useFirstRoomTexts();
  const [text, setText] = createSignal('');
  const say = (): void => {
    if (text() === '') return;
    props.onSay(text());
    setText('');
  };
  return (
    <div class={styles['field']}>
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

export const ArenaChat = (props: ArenaChatProps) => {
  const { preferences, say, snowstorm } = props.controls;
  const hasHiddenBubbles = followSource(preferences, (source) => source.hasHiddenBubbles);
  return (
    <div class={styles['chat']}>
      <BubbleLog
        isHidden={hasHiddenBubbles()}
        preferences={preferences}
        readShift={() => 0}
        listen={(add) =>
          snowstorm.feed.subscribe((news) => {
            if (news.kind === 'speech') {
              add(describeSpeech(news.speaker, news.text), findSpeakerCenter(news.speaker.team));
            }
          })
        }
      />
      <SpeechField onSay={say} />
    </div>
  );
};
