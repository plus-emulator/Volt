import { PushButton } from '@volt/interface/parts';
import { createSignal, For } from 'solid-js';
import { countFailures, describeTargets, type Report } from '../report.ts';
import { TrialTable } from '../trial-table/trial-table.tsx';
import { writeMarkdown } from '../write-markdown.ts';
import styles from './result-sheet.module.css';

interface ResultSheetProps {
  readonly report: Report;
}

const summarize = (report: Report): string => {
  const failureCount = countFailures(report);
  if (failureCount > 0) return `${failureCount} targets are missed`;
  return report.warnings.length > 0 ? 'No target is missed, but read the warning' : 'Every target is met';
};

export const ResultSheet = (props: ResultSheetProps) => {
  const [copyLabel, setCopyLabel] = createSignal('Copy as Markdown');
  const markdown = () => writeMarkdown(props.report);
  const copy = async (): Promise<void> => {
    const isCopied = await navigator.clipboard.writeText(markdown()).then(
      () => true,
      () => false,
    );
    setCopyLabel(isCopied ? 'Copied' : 'Copying is blocked, select the text at the bottom');
  };
  return (
    <main class={styles['sheet']}>
      <h1>{summarize(props.report)}</h1>
      <For each={props.report.warnings}>{(warning) => <p class={styles['warning']}>{warning}</p>}</For>
      <p>{describeTargets(props.report.targets)}</p>
      <div class={styles['buttons']}>
        <PushButton isMainAction onPress={() => void copy()}>
          {copyLabel()}
        </PushButton>
        <PushButton onPress={() => location.reload()}>Run again</PushButton>
      </div>
      <div class={styles['trials']}>
        <For each={props.report.trials}>{(trial) => <TrialTable trial={trial} />}</For>
      </div>
      <dl class={styles['device']}>
        <For each={Object.entries(props.report.device)}>
          {([name, value]) => (
            <div>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          )}
        </For>
      </dl>
      <details>
        <summary>Markdown</summary>
        <pre class={styles['markdown']}>{markdown()}</pre>
      </details>
    </main>
  );
};
