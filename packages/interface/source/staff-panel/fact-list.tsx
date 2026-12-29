import { For } from 'solid-js';
import styles from './staff-panel.module.css';

interface FactListProps {
  readonly facts: Readonly<Record<string, string | number>>;
}

export const FactList = (props: FactListProps) => (
  <dl class={styles['facts']}>
    <For each={Object.entries(props.facts)}>
      {([name, value]) => (
        <>
          <dt>{name}</dt>
          <dd class={styles['fact']}>{value}</dd>
        </>
      )}
    </For>
  </dl>
);
