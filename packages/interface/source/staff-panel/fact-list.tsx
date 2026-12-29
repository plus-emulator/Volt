import { For } from 'solid-js';
import { Well } from '../well/well.tsx';
import styles from './staff-panel.module.css';

interface FactListProps {
  readonly facts: Readonly<Record<string, string | number>>;
}

export const FactList = (props: FactListProps) => (
  <Well>
    <dl class={styles['facts']}>
      <For each={Object.entries(props.facts)}>
        {([name, value]) => (
          <div class={styles['fact']}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        )}
      </For>
    </dl>
  </Well>
);
