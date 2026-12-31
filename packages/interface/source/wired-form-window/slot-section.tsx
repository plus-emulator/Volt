import type { Element as SolidElement } from 'solid-js';
import { Section } from '../wired-fields/section.tsx';
import styles from './wired-form-window.module.css';

interface SlotSectionProps {
  readonly title: string;
  readonly children: SolidElement;
}

export const SlotSection = (props: SlotSectionProps) => (
  <Section title={props.title}>
    <div class={styles['slot']}>{props.children}</div>
  </Section>
);
