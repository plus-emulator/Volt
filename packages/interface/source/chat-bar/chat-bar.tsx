import type { Room } from '@volt/world';
import { createSignal, type Element as SolidElement, lazy, Show } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import styles from './chat-bar.module.css';
import { ChatInput } from './chat-input.tsx';
import { focusOnTyping } from './focus-on-typing.ts';
import { showTypingSign } from './show-typing-sign.ts';
import type { ChatControls } from './take-chat-key.ts';

const ChatHelp = lazy(() => import('./chat-help.tsx'), { export: 'ChatHelp' });

interface ChatBarProps extends ChatControls {
  readonly openHelp: (() => void) | undefined;
  readonly room: Room;
  readonly bubblePicker: SolidElement;
  readonly children: SolidElement;
}

const NO_PLACE = {};

export const ChatBar = (props: ChatBarProps) => {
  const readText = useFirstRoomTexts();
  const secondsPaused = createCountdown(followSource(props.room, (room) => room.policies.chatResumesAt));
  const [isHelpWanted, setIsHelpWanted] = createSignal(false);
  showTypingSign(props.field, props.avatar.showTyping);
  focusOnTyping(props.field);

  return (
    <div class={styles['bar']} data-part="chat-bar">
      <div class={styles['parts']}>
        <PlacedParts parts={props.contributions.parts.chatBar} place={NO_PLACE} />
      </div>
      <div
        class={styles['frame']}
        onPointerEnter={({ pointerType }) => {
          if (pointerType === 'mouse') setIsHelpWanted(true);
        }}
      >
        {props.bubblePicker}
        <Show when={secondsPaused() > 0}>
          <output class={styles['pause']}>
            {readText('chat.input.alert.flood').replace('%time%', String(secondsPaused()))}
          </output>
        </Show>
        <ChatInput controls={props} isHidden={secondsPaused() > 0} />
        <LoadedPanel when={isHelpWanted() && props.openHelp}>
          {(openHelp) => <ChatHelp onPress={openHelp()} />}
        </LoadedPanel>
      </div>
      {props.children}
    </div>
  );
};
