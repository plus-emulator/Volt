import { type Element as SolidElement, Show } from 'solid-js';
import { BubbleWords, describeOriginal } from '../chat-bubble/bubble-words.tsx';
import type { ChatRewordings } from '../chat-rewordings.ts';
import { asSpeech, findMoment, type PastLine } from '../past-lines/past-lines.ts';
import styles from './past-chat-tray.module.css';

interface PastChatLineProps {
  readonly entry: PastLine;
  readonly rewordings: ChatRewordings;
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
  const name = (): string => ('name' in props.entry ? props.entry.name : props.entry.speaker.name);
  const speech = () => asSpeech(props.entry);
  const rewording = () => props.rewordings.find(speech()?.id ?? 0);
  const original = () => {
    const spoken = speech();
    return spoken && describeOriginal(spoken, rewording());
  };
  return (
    <div class={styles['line']} title={original()}>
      <time class={styles['time']}>{CLOCK_FORMAT.format(findMoment(props.entry))}</time>
      <Show when={speech()} fallback={<p class={styles['room']}>{name()}</p>}>
        {(spoken) => (
          <BubbleWords speech={spoken()} rewording={rewording()} class={styles['bubble']}>
            {props.children}
          </BubbleWords>
        )}
      </Show>
      <Show when={original()}>
        {(text) => (
          <p class={styles['original']} dir="auto">
            {text()}
          </p>
        )}
      </Show>
      <button type="button" class={styles['choice']} aria-label={name()} onClick={() => props.onPress()} />
    </div>
  );
};
