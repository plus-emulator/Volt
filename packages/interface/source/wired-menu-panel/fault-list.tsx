import type { WiredFault } from '@volt/world';
import { For, Show } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import { explainFault } from './explain-fault.ts';
import styles from './wired-menu-panel.module.css';

interface FaultListProps {
  readonly faults: readonly WiredFault[];
}

const describeCount = ({ count, happenedAt = 0 }: WiredFault): string =>
  `${count.toLocaleString()} ×, last at ${describeMoment(happenedAt)}`;

export const FaultList = (props: FaultListProps) => {
  const happened = () => props.faults.filter(({ count }) => count > 0);
  return (
    <Show when={happened().length > 0} fallback={<p class={styles['text']}>Nothing went wrong.</p>}>
      <ul class={styles['rows']}>
        <For each={happened()} keyed={({ name }) => name}>
          {(fault) => (
            <li class={styles['fault']} data-warning={fault().isWarning ? '' : undefined}>
              <b>{explainFault(fault().name).title}</b>
              <span>{describeCount(fault())}</span>
              <span class={styles['explanation']}>{explainFault(fault().name).explanation}</span>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
};
