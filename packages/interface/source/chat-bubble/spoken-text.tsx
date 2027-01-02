import { createMemo, type Element as SolidElement, For, Show } from 'solid-js';
import { type MarkedRun, readMarkedText, splitWholeColor } from '../marked-text/read-marked-text.ts';
import { countTabs, hasColumns, placeCell, splitColumns } from '../marked-text/split-columns.ts';

interface SpokenTextProps {
  readonly bubbleStyle: number;
  readonly text: string;
  readonly rewording?: string | undefined;
  readonly children?: SolidElement;
}

const NOTICE_STYLES = new Set([31, 34]);
const FIRST_NOTICE_STYLE = 200;
const FIRST_COLLECTED_STYLE = 1000;

const isNotice = (bubbleStyle: number): boolean =>
  NOTICE_STYLES.has(bubbleStyle) || (bubbleStyle >= FIRST_NOTICE_STYLE && bubbleStyle < FIRST_COLLECTED_STYLE);

const readRuns = ({ bubbleStyle, rewording, text }: SpokenTextProps): readonly MarkedRun[] => {
  if (rewording === undefined && isNotice(bubbleStyle)) return readMarkedText(text);
  const { body, marks } = splitWholeColor(text);
  return [{ marks, text: rewording === undefined ? body : splitWholeColor(rewording).body, start: 0 }];
};

const Runs = (props: { readonly runs: readonly MarkedRun[] }) => (
  <For each={props.runs}>{({ marks, text }) => <span data-mark={marks.join(' ')}>{text}</span>}</For>
);

export const SpokenText = (props: SpokenTextProps) => {
  const runs = createMemo(() => readRuns(props));
  const lines = createMemo(() => splitColumns(runs()));
  return (
    <Show
      when={isNotice(props.bubbleStyle) && hasColumns(runs())}
      fallback={
        <>
          {props.children}
          <Runs runs={runs()} />
        </>
      }
    >
      <span data-columns style={{ '--tabs': countTabs(lines()) }}>
        <For each={lines()}>
          {(cells, line) => (
            <For each={cells}>
              {(cell, column) => (
                <span data-cell style={{ 'grid-column': placeCell(column(), cells) }}>
                  <Show when={line() + column() === 0}>{props.children}</Show>
                  <Runs runs={cell} />
                </span>
              )}
            </For>
          )}
        </For>
      </span>
    </Show>
  );
};
