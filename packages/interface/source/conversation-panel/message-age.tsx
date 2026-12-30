import { createSignal, onSettled, useContext } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './conversation-bubble.module.css';
import { ConversationClock } from './conversation-clock.ts';

const SECONDS_PER_UNIT = [
  ['years', 31_536_000],
  ['months', 2_592_000],
  ['days', 86_400],
  ['hours', 3600],
  ['minutes', 60],
] as const;

const measureAge = (seconds: number) => {
  const [unit, secondsPerUnit] = SECONDS_PER_UNIT.find(([, duration]) => seconds > duration) ?? ['seconds', 1];
  return { unit, amount: Math.round(seconds / secondsPerUnit) };
};

const followView = (element: Element, onChange: (isInView: boolean) => void): (() => void) => {
  const observer = new IntersectionObserver((entries) => onChange(entries.at(-1)?.isIntersecting ?? false));
  observer.observe(element);
  return () => observer.disconnect();
};

export const MessageAge = (props: { readonly sentAt: number }) => {
  const readText = useWindowTexts();
  const now = useContext(ConversationClock);
  const [label, setLabel] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const [isInView, setInView] = createSignal(false);
  const describeAge = (): string => {
    const readAt = isInView() ? now() : Date.now();
    const { amount, unit } = measureAge(Math.max(0, readAt - props.sentAt) / MILLISECONDS_PER_SECOND);
    return readText(`friendlytime.${unit}.ago`, { amount });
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
