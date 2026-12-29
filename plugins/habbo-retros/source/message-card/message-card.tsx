import type { Element as SolidElement } from 'solid-js';
import styles from './message-card.module.css';

interface MessageCardProps {
  readonly title: string;
  readonly text: string;
  readonly children?: SolidElement;
}

export const MessageCard = (props: MessageCardProps) => (
  <section class={styles['card']}>
    <strong class={styles['title']}>{props.title}</strong>
    <p class={styles['text']}>{props.text}</p>
    <div class={styles['commands']}>{props.children}</div>
  </section>
);
