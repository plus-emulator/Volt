import type { Element as SolidElement } from 'solid-js';
import { CommandRow } from '../command-row/command-row.tsx';
import styles from './message-card.module.css';

interface MessageCardProps {
  readonly pictureUrl: string;
  readonly title: string;
  readonly text: string;
  readonly children: SolidElement;
}

export const MessageCard = (props: MessageCardProps) => (
  <section class={styles['card']}>
    <span class={styles['plate']}>
      <img class={styles['picture']} src={props.pictureUrl} alt="" draggable="false" />
    </span>
    <strong class={styles['title']}>{props.title}</strong>
    <p class={styles['text']}>{props.text}</p>
    <CommandRow>{props.children}</CommandRow>
  </section>
);
