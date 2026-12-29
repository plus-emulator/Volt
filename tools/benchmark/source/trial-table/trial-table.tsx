import { For, Show } from 'solid-js';
import { nameVerdict, type TrialReport } from '../report.ts';
import styles from './trial-table.module.css';

interface TrialTableProps {
  readonly trial: TrialReport;
}

export const TrialTable = (props: TrialTableProps) => (
  <table class={styles['table']}>
    <caption>{props.trial.name}</caption>
    <tbody>
      <For each={props.trial.measurements}>
        {({ hasPassed, label, value }) => (
          <tr>
            <th scope="row">{label}</th>
            <td>
              {value}
              <Show when={hasPassed !== undefined}>
                <span class={styles['verdict']} data-verdict={nameVerdict(hasPassed === true)}>
                  {nameVerdict(hasPassed === true)}
                </span>
              </Show>
            </td>
          </tr>
        )}
      </For>
    </tbody>
  </table>
);
