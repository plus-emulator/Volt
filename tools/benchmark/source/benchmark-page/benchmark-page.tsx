import { PushButton } from '@volt/interface/parts';
import { createSignal, Match, Switch } from 'solid-js';
import type { Report } from '../report.ts';
import { ResultSheet } from '../result-sheet/result-sheet.tsx';
import { runBenchmark } from '../run-benchmark.ts';
import styles from './benchmark-page.module.css';

export const BenchmarkPage = () => {
  const [progress, setProgress] = createSignal<string>();
  const [report, setReport] = createSignal<Report>();
  const [hasFailed, setHasFailed] = createSignal(false);
  let stageElement: HTMLDivElement | undefined;
  const start = async (): Promise<void> => {
    if (!stageElement) return;
    try {
      const finishedReport = await runBenchmark(stageElement, (message) => {
        setProgress(message);
      });
      setReport(finishedReport);
    } catch {
      setHasFailed(true);
    }
  };
  return (
    <>
      <div class={styles['stage']} ref={(element) => (stageElement = element)} hidden={report() !== undefined} />
      <Switch
        fallback={
          <main class={styles['welcome']}>
            <h1>How fast is Volt on this device?</h1>
            <p>
              The benchmark shows five scenes and takes about a minute. Keep this page in front and do not touch the
              screen until the table appears.
            </p>
            <PushButton isMainAction onPress={() => void start()}>
              Start
            </PushButton>
          </main>
        }
      >
        <Match when={hasFailed()}>
          <p class={styles['welcome']} role="alert">
            The benchmark stopped. It needs WebGL2 and the art of the hotel at /assets.
          </p>
        </Match>
        <Match when={report()}>{(finishedReport) => <ResultSheet report={finishedReport()} />}</Match>
        <Match when={progress()}>
          <p class={styles['progress']}>{progress()}</p>
        </Match>
      </Switch>
    </>
  );
};
