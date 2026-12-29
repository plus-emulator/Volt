import type { Element as SolidElement } from 'solid-js';
import styles from './group-form-heading.module.css';

interface GroupFormHeadingProps {
  readonly title: string;
  readonly text: string;
  readonly children: SolidElement;
}

export const GroupFormHeading = (props: GroupFormHeadingProps) => (
  <header class={styles['heading']}>
    <strong class={styles['title']}>{props.title}</strong>
    <span class={styles['text']}>{props.text}</span>
    {props.children}
  </header>
);
