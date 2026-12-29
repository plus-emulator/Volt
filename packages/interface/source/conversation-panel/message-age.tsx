import { createSignal, onSettled, useContext } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import { describeElapsed } from '../describe-time.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import styles from './conversation-bubble.module.css';
import { ConversationClock } from './conversation-clock.ts';

const followView = (element: Element, onChange: (isInView: boolean) => void): (() => void) => {
  const observer = new IntersectionObserver((entries) => onChange(entries.at(-1)?.isIntersecting ?? false));
  observer.observe(element);
  return () => observer.disconnect();
};

export const MessageAge = (props: { readonly sentAt: number }) => {
  const now = useContext(ConversationClock);
  const [label, setLabel] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const [isInView, setInView] = createSignal(false);
  const describeAge = (): string => {
    const readAt = isInView() ? now() : Date.now();
    return describeElapsed(Math.max(0, readAt - props.sentAt) / MILLISECONDS_PER_SECOND);
  };
  onSettled(() => {
    const element = label();
    return element && followView(element, setInView);
  });
  return (
    <time ref={setLabel} class={styles['time']} title={describeMoment(props.sentAt)}>
      {describeAge()}
    </time>
  );
};
