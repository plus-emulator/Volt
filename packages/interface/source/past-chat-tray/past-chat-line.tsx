import { type Element as SolidElement, Show } from 'solid-js';
import { BubbleWords } from '../chat-bubble/bubble-words.tsx';
import { asSpeech, findMoment, type PastLine } from '../past-lines/past-lines.ts';
import styles from './past-chat-tray.module.css';

interface PastChatLineProps {
  readonly entry: PastLine;
  readonly onPress: () => void;
  readonly children: SolidElement;
}

const CLOCK_FORMAT = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export const PastChatLine = (props: PastChatLineProps) => {
  let pressedAt = 0;
  const name = (): string => ('name' in props.entry ? props.entry.name : props.entry.speaker.name);
  return (
    <div class={styles['line']}>
      <time class={styles['time']}>{CLOCK_FORMAT.format(findMoment(props.entry))}</time>
      <Show when={asSpeech(props.entry)} fallback={<p class={styles['room']}>{name()}</p>}>
        {(speech) => (
          <BubbleWords speech={speech()} class={styles['bubble']}>
            {props.children}
          </BubbleWords>
        )}
      </Show>
      <button
        type="button"
        class={styles['choice']}
        aria-label={name()}
        onMouseDown={({ clientY }) => {
          pressedAt = clientY;
        }}
        onClick={({ clientY, detail }) => {
          const hasDragged = detail > 0 && clientY !== pressedAt;
          if (!hasDragged) props.onPress();
        }}
      />
    </div>
  );
};
