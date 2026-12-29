import type { WiredCount, WiredLoad } from '@volt/world';
import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { FaultList } from './fault-list.tsx';
import { repeatRequest } from './repeat-request.ts';
import styles from './wired-menu-panel.module.css';
import type { WiredPageProps } from './wired-page-props.ts';

interface LoadRow {
  readonly title: string;
  readonly read: (load: WiredLoad) => WiredCount;
  readonly highShare: number;
  readonly fullShare: number;
}

const FURNITURE_SHARES = { highShare: 0.6, fullShare: 0.85 };
const VARIABLE_SHARES = { highShare: 0.5, fullShare: 0.8 };

const LOAD_ROWS: readonly LoadRow[] = [
  { title: 'Wired load', read: ({ cost }) => cost, highShare: 0.3, fullShare: 0.7 },
  { title: 'Floor furniture', read: ({ floorFurniture }) => floorFurniture, ...FURNITURE_SHARES },
  { title: 'Wall furniture', read: ({ wallFurniture }) => wallFurniture, ...FURNITURE_SHARES },
  { title: 'Kept furniture variables', read: ({ furnitureVariables }) => furnitureVariables, ...VARIABLE_SHARES },
  { title: 'Kept avatar variables', read: ({ playerVariables }) => playerVariables, ...VARIABLE_SHARES },
  { title: 'Kept room variables', read: ({ roomVariables }) => roomVariables, ...VARIABLE_SHARES },
];

const describeCount = ({ amount, limit }: WiredCount): string =>
  `${Math.round(amount).toLocaleString()} / ${Math.round(limit).toLocaleString()}`;

const LoadMeter = (props: { readonly load: WiredLoad; readonly row: LoadRow }) => {
  const count = () => props.row.read(props.load);
  return (
    <>
      <span>{props.row.title}</span>
      <meter
        class={styles['meter']}
        aria-label={props.row.title}
        max={count().limit}
        low={count().limit * props.row.highShare}
        high={count().limit * props.row.fullShare}
        optimum={0}
        value={count().amount}
      />
      <b class={styles['number']}>{describeCount(count())}</b>
    </>
  );
};

export const MonitorPage = (props: WiredPageProps) => {
  const { commands, menu, wired } = props.controls;
  const load = followSource(menu, ({ content }) => content.load);
  const faults = followSource(menu, ({ content }) => content.faults);
  const canChange = followSource(wired, (source) => source.canChange);
  repeatRequest(() => undefined, commands.measureLoad);
  return (
    <div class={styles['page']}>
      <Show when={load()} fallback={<p class={styles['text']}>Measuring…</p>}>
        {(shown) => (
          <div class={styles['meters']}>
            <For each={LOAD_ROWS}>{(row) => <LoadMeter load={shown()} row={row} />}</For>
          </div>
        )}
      </Show>
      <Show when={load()?.isHeavy}>
        <p class={styles['alert']}>This room runs so much Wired that the hotel slows it down.</p>
      </Show>
      <div class={styles['bar']}>
        <h3 class={styles['heading']}>Faults</h3>
        <Show when={canChange()}>
          <PushButton isDisabled={!faults()?.some(({ count }) => count > 0)} onPress={commands.clearFaults}>
            Clear
          </PushButton>
        </Show>
      </div>
      <FaultList faults={faults() ?? []} />
    </div>
  );
};
