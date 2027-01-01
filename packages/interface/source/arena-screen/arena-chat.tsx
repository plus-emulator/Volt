import type { TeamMember } from '@volt/world';
import { createEffect, createSignal } from 'solid-js';
import type { FloatingWords } from '../chat-bubble/chat-bubble.tsx';
import { BubbleLog } from '../chat-log/bubble-log.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './arena-chat.module.css';
import { RED_TEAM } from './teams.ts';

interface ArenaChatProps {
  readonly controls: Pick<HotelControls, 'preferences' | 'snowstorm'>;
  readonly askedFriend: TeamMember | undefined;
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
  innerWidth / 2 + (team === RED_TEAM ? DISTANCE_FROM_MIDDLE : -DISTANCE_FROM_MIDDLE);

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
  const { hasHiddenBubbles, preferences } = props.controls.preferences;
  const { say, snowstorm } = props.controls.snowstorm;
  const readText = useWindowTexts();
  return (
    <div class={styles['chat']}>
      <BubbleLog
        isHidden={hasHiddenBubbles()}
        preferences={preferences}
        readShift={() => 0}
        listen={(add) => {
          const addSpeech = (speaker: TeamMember, text: string): void =>
            add(describeSpeech(speaker, text), findSpeakerCenter(speaker.team));
          createEffect(
            () => props.askedFriend,
            (friend) => {
              if (friend) addSpeech(friend, readText('snowwar.friend_request.sent'));
            },
            { defer: true },
          );
          return snowstorm.feed.subscribe((news) => {
            if (news.kind === 'speech') addSpeech(news.speaker, news.text);
          });
        }}
      />
      <SpeechField onSay={say} />
    </div>
  );
};
