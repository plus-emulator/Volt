export interface MarkedRun {
  readonly text: string;
  readonly start: number;
  readonly marks: readonly string[];
}

const CARRIAGE_RETURN = /\r\n?/g;
const TAG = /(\[\/?[a-z]+\])/i;
const STYLES = new Set(['b', 'i', 'u']);
const COLORS = new Set(['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple', 'pink']);
const WHOLE_COLOR = /^@([a-z]+)@ ?/;

const readOpener = (part: string): string | undefined => {
  const name = /^\[([a-z]+)\]$/i.exec(part)?.[1]?.toLowerCase() ?? '';
  return STYLES.has(name) || COLORS.has(name) ? name : undefined;
};

const findClosers = (parts: readonly string[]): ReadonlyMap<number, number> => {
  const closers = new Map<number, number>();
  const open: { readonly name: string; readonly index: number }[] = [];
  for (const [index, part] of parts.entries()) {
    const name = readOpener(part);
    if (name) open.push({ name, index });
    const last = open.at(-1);
    if (!last || part.toLowerCase() !== `[/${last.name}]`) continue;
    closers.set(last.index, index);
    open.pop();
  }
  return closers;
};

const keepLastColor = (marks: readonly string[]): readonly string[] => {
  const color = marks.findLast((mark) => COLORS.has(mark));
  return marks.filter((mark) => STYLES.has(mark) || mark === color);
};

export const splitWholeColor = (written: string): { readonly body: string; readonly marks: string[] } => {
  const [prefix = '', color = ''] = WHOLE_COLOR.exec(written) ?? [];
  return COLORS.has(color) ? { body: written.slice(prefix.length), marks: [color] } : { body: written, marks: [] };
};

export const readMarkedText = (written: string): readonly MarkedRun[] => {
  const { body, marks } = splitWholeColor(written);
  const parts = body.replace(CARRIAGE_RETURN, '\n').split(TAG);
  const closers = findClosers(parts);
  const closing = new Set(closers.values());
  const runs: MarkedRun[] = [];
  let start = 0;
  for (const [index, text] of parts.entries()) {
    if (closing.has(index)) marks.pop();
    else if (closers.has(index)) marks.push(readOpener(text) ?? '');
    else {
      runs.push({ text, start, marks: keepLastColor(marks) });
      start += text.length;
    }
  }
  return runs;
};
