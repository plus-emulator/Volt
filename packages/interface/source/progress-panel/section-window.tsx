import { type Element as SolidElement, Loading } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { Frame } from '../panel/frames.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import styles from './progress-panel.module.css';

interface SectionWindowProps {
  readonly title: string;
  readonly rules?: WindowRules;
  readonly frame?: Frame;
  readonly isModal?: boolean;
  readonly onClose: () => void;
  readonly children: SolidElement;
}

export const SectionWindow = (props: SectionWindowProps) => (
  <Panel title={props.title} isModal={props.isModal} frame={props.frame} rules={props.rules} onClose={props.onClose}>
    <section class={styles['section']}>
      <Loading fallback={<p>Loading…</p>}>{props.children}</Loading>
    </section>
  </Panel>
);
