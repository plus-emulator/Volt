import type { MarkedRun } from './read-marked-text.ts';

type Cell = readonly MarkedRun[];

const COLUMN_TAG = '[a]';

export const countTabs = (lines: readonly (readonly Cell[])[]): number =>
  Math.max(...lines.map((cells) => cells.length - 1));

export const placeCell = (column: number, cells: readonly Cell[]): string =>
  `${column + 1} / ${column === cells.length - 1 ? -1 : 'auto'}`;

const isColumnTag = (run: MarkedRun | undefined): boolean => run?.text.toLowerCase() === COLUMN_TAG;

export const hasColumns = (runs: readonly MarkedRun[]): boolean => runs.some(isColumnTag);

const splitLines = (run: MarkedRun): readonly MarkedRun[] => {
  let start = run.start;
  return run.text.split('\n').map((text) => {
    const line = { ...run, text, start };
    start += text.length + 1;
    return line;
  });
};

const trimAtTags = (run: MarkedRun, before?: MarkedRun, after?: MarkedRun): MarkedRun => {
  const text = isColumnTag(after) ? run.text.replace(/(?<![ \t])[ \t]+$/, '') : run.text;
  const trimmed = isColumnTag(before) ? text.replace(/^[ \t]+/, '') : text;
  return { ...run, text: trimmed, start: run.start + text.length - trimmed.length };
};

export const splitColumns = (runs: readonly MarkedRun[]): readonly (readonly Cell[])[] => {
  const lines: MarkedRun[][][] = [[[]]];
  for (const [index, run] of runs.entries()) {
    if (isColumnTag(run)) {
      lines.at(-1)?.push([]);
      continue;
    }
    for (const [line, piece] of splitLines(trimAtTags(run, runs[index - 1], runs[index + 1])).entries()) {
      if (line > 0) lines.push([[]]);
      lines.at(-1)?.at(-1)?.push(piece);
    }
  }
  return lines;
};
