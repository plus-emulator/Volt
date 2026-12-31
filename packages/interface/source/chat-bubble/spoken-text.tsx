import { For, Show } from 'solid-js';
import { type MarkedRun, readMarkedText, splitWholeColor } from '../marked-text/read-marked-text.ts';

interface SpokenTextProps {
  readonly bubbleStyle: number;
  readonly text: string;
}

type Words = Pick<MarkedRun, 'marks' | 'text'>;

const NOTICE_STYLES = new Set([31, 34]);
const FIRST_NOTICE_STYLE = 200;
const FIRST_COLLECTED_STYLE = 1000;
const LINE_BREAK = /\r\n?|\n/;
const COLUMN_BREAK = '\t';

const isNotice = (bubbleStyle: number): boolean =>
  NOTICE_STYLES.has(bubbleStyle) || (bubbleStyle >= FIRST_NOTICE_STYLE && bubbleStyle < FIRST_COLLECTED_STYLE);

const splitRuns = (runs: readonly Words[], breaks: RegExp | string): readonly (readonly Words[])[] => {
  const groups: Words[][] = [[]];
  for (const { marks, text } of runs) {
    for (const [order, part] of text.split(breaks).entries()) {
      if (order > 0) groups.push([]);
      groups.at(-1)?.push({ marks, text: part });
    }
  }
  return groups;
};

const readRuns = ({ bubbleStyle, text }: SpokenTextProps): readonly Words[] => {
  if (isNotice(bubbleStyle)) return readMarkedText(text);
  const { body, marks } = splitWholeColor(text);
  return [{ marks, text: body }];
};

const Runs = (props: { readonly runs: readonly Words[] }) => (
  <For each={props.runs}>{({ marks, text }) => <span data-mark={marks.join(' ')}>{text}</span>}</For>
);

export const SpokenText = (props: SpokenTextProps) => {
  const runs = () => readRuns(props);
  const hasColumns = (): boolean =>
    isNotice(props.bubbleStyle) && runs().some(({ text }) => text.includes(COLUMN_BREAK));
  return (
    <Show when={hasColumns()} fallback={<Runs runs={runs()} />}>
      <For each={splitRuns(runs(), LINE_BREAK)}>
        {(row) => (
          <span data-row>
            <For each={splitRuns(row, COLUMN_BREAK)}>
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
