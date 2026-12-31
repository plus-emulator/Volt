import { For } from 'solid-js';
import { readPlainText } from '../read-plain-text.ts';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import styles from './note.module.css';
import { section } from './section.tsx';

interface LevelPoints {
  readonly level: number;
  readonly points: number;
}

const SHOWN_LEVELS = [1, 2, 3, 5, 10, 20];
const FIRST: LevelPoints = { level: 1, points: 0 };
const UNREACHABLE = 'not reached';
const OUT_OF_BOUNDS = 'too many';
const LINE = /\r?\n/;
const ROUNDING = 1e-9;
const PERCENT = 100;

const readStep = (line: string): LevelPoints | undefined => {
  const [level = Number.NaN, points = Number.NaN] = line.split('=', 2).map(Number);
  return Number.isFinite(level) && Number.isFinite(points) ? { level, points } : undefined;
};

const readSteps = (text: string): readonly LevelPoints[] => {
  const written = text
    .split(LINE)
    .map(readStep)
    .filter((step) => step !== undefined);
  const steps = [FIRST, ...written];
  const isRising = written.every(({ level, points }, position) => {
    const before = steps[position] ?? FIRST;
    return level > before.level && points > before.points;
  });
  return isRising ? steps : [];
};

const findWrittenPoints = (text: string, wanted: number): number | undefined => {
  const steps = readSteps(text);
  const next = steps.findIndex(({ level }) => level >= wanted);
  const to = steps[next];
  if (!to || to.level === wanted) return to?.points;
  const from = steps[next - 1] ?? FIRST;
  return from.points + Math.trunc(((to.points - from.points) / (to.level - from.level)) * (wanted - from.level));
};

const findGrownPoints = (first: number, percent: number, level: number): number => {
  const growth = percent / PERCENT;
  return Math.trunc((first * ((1 + growth) ** (level - 1) - 1 + ROUNDING)) / growth);
};

const LEVEL_FINDERS: ReadonlyMap<number, (form: WiredForm, level: number) => number | undefined> = new Map([
  [0, (form, level) => findWrittenPoints(form.settings().text, level)],
  [1, (form, level) => (level > form.readNumber(3) ? undefined : form.readNumber(2) * (level - 1))],
  [
    2,
    (form, level) =>
      level > form.readNumber(4) ? undefined : findGrownPoints(form.readNumber(2), form.readNumber(3), level),
  ],
]);

const findPoints = (form: WiredForm, level: number): number | undefined =>
  LEVEL_FINDERS.get(form.readNumber(1))?.(form, level);

const describePoints = (points: number | undefined): string => {
  if (points === undefined) return UNREACHABLE;
  return Number.isSafeInteger(points) ? `${points}` : OUT_OF_BOUNDS;
};

export const levelPreview: WiredField = section(
  'wiredfurni.params.levelup.preview',
  [
    (props) => (
      <div class={styles['note']}>
        <For each={SHOWN_LEVELS}>
          {(level) => (
            <div>
              {readPlainText(
                props.form.text('wiredfurni.params.levelup.preview.entry', {
                  lvl: level,
                  xp: describePoints(findPoints(props.form, level)),
                }),
              )}
            </div>
          )}
        </For>
      </div>
    ),
  ],
  'folded',
);
