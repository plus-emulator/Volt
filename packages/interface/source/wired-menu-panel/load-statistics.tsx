import type { WiredLoad } from '@volt/world';
import { For, Show } from 'solid-js';
import { useWiredTexts } from '../wired-texts.tsx';
import { findPressure, LINES_AFTER_HEAVY, LINES_BEFORE_HEAVY, type LoadLine, type Pressure } from './load-lines.ts';
import styles from './monitor-page.module.css';
import parts from './wired-parts.module.css';

interface StatisticProps {
  readonly name: LoadLine['key'] | 'is_heavy';
  readonly values: Readonly<Record<string, string>>;
  readonly pressure: Pressure;
}

const COLORED_WORDS = /^(.*?)<font[^>]*>(.*)<\/font>$/;

const Statistic = (props: StatisticProps) => {
  const text = useWiredTexts();
  const words = () => {
    const written = text(`wiredmenu.monitor.statistics.${props.name}`, props.values);
    const [, title = written, value = ''] = COLORED_WORDS.exec(written) ?? [];
    return { title, value };
  };
  return (
    <p class={styles['statistic']} data-pressure={props.pressure}>
      {words().title}
      <span class={styles['amount']}>{words().value}</span>
    </p>
  );
};

const LoadStatistic = (props: { readonly load: WiredLoad; readonly line: LoadLine }) => {
  const count = () => props.line.read(props.load);
  return (
    <Statistic
      name={props.line.key}
      values={{ amount: count().amount.toFixed(0), limit: count().limit.toFixed(0) }}
      pressure={findPressure(count(), props.line)}
    />
  );
};

export const LoadStatistics = (props: { readonly load: WiredLoad | undefined }) => {
  const text = useWiredTexts();
  return (
    <div class={[parts['slot'], styles['statistics']]}>
      <div class={styles['lines']}>
        <Show when={props.load}>
          {(load) => (
            <>
              <For each={LINES_BEFORE_HEAVY}>{(line) => <LoadStatistic load={load()} line={line} />}</For>
              <Statistic
                name="is_heavy"
                values={{ bool: text(`wiredmenu.bool.${load().isHeavy ? 'yes' : 'no'}`) }}
                pressure={load().isHeavy ? 'high' : 'low'}
              />
              <For each={LINES_AFTER_HEAVY}>{(line) => <LoadStatistic load={load()} line={line} />}</For>
            </>
          )}
        </Show>
      </div>
    </div>
  );
};
