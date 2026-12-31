import { createMemo, For, Show } from 'solid-js';
import { type MarkedRun, readMarkedText, splitWholeColor } from '../marked-text/read-marked-text.ts';
import { hasColumns, splitColumns } from '../marked-text/split-columns.ts';

interface SpokenTextProps {
  readonly bubbleStyle: number;
  readonly text: string;
}

const NOTICE_STYLES = new Set([31, 34]);
const FIRST_NOTICE_STYLE = 200;
const FIRST_COLLECTED_STYLE = 1000;

const isNotice = (bubbleStyle: number): boolean =>
  NOTICE_STYLES.has(bubbleStyle) || (bubbleStyle >= FIRST_NOTICE_STYLE && bubbleStyle < FIRST_COLLECTED_STYLE);

const readRuns = ({ bubbleStyle, text }: SpokenTextProps): readonly MarkedRun[] => {
  if (isNotice(bubbleStyle)) return readMarkedText(text);
  const { body, marks } = splitWholeColor(text);
  return [{ marks, text: body, start: 0 }];
};

const Runs = (props: { readonly runs: readonly MarkedRun[] }) => (
  <For each={props.runs}>{({ marks, text }) => <span data-mark={marks.join(' ')}>{text}</span>}</For>
);

export const SpokenText = (props: SpokenTextProps) => {
  const runs = createMemo(() => readRuns(props));
  return (
    <Show when={isNotice(props.bubbleStyle) && hasColumns(runs())} fallback={<Runs runs={runs()} />}>
      <For each={splitColumns(runs())}>
        {(row) => (
          <span data-row>
            <For each={row}>
              {(cell) => (
                <span data-cell>
                  <Runs runs={cell} />
                </span>
              )}
            </For>
          </span>
        )}
      </For>
    </Show>
  );
};
