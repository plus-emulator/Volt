import { type Accessor, createEffect, createSignal, onCleanup } from 'solid-js';
import { isPageStill } from '../is-page-still.ts';

interface BarState {
  readonly subject: string | number;
  readonly progress: number;
  readonly goal: number;
}

interface BarRun {
  readonly from: number;
  readonly at: number;
  readonly to: number;
}

const STEP_MILLISECONDS = 32;

const step = ({ at, from, to }: BarRun, elapsed: number): BarRun => {
  const left = to - at;
  const pixels = Math.max(1, (elapsed / STEP_MILLISECONDS) * Math.round(Math.sqrt(Math.abs(left))));
  return { from, to, at: at + Math.sign(left) * Math.min(Math.abs(left), pixels) };
};

const isSameBar = (one: BarState, other: BarState): boolean => one.subject === other.subject && one.goal === other.goal;

export const createRunningBar = (state: Accessor<BarState>, length: Accessor<number>, onArrive: () => void) => {
  const [run, setRun] = createSignal<BarRun | undefined>(undefined, { ownedWrite: true });
  let frame = 0;
  onCleanup(() => cancelAnimationFrame(frame));
  const findPlace = ({ goal, progress }: BarState): number =>
    Math.max(0, Math.round((length() * progress) / Math.max(1, goal)));

  const runOn = (current: BarRun, shownAt: number): void => {
    frame = requestAnimationFrame((now) => {
      const next = step(current, now - shownAt);
      if (next.at !== next.to) {
        setRun(next);
        runOn(next, now);
        return;
      }
      setRun(undefined);
      onArrive();
    });
  };

  createEffect(state, (next, previous = next) => {
    cancelAnimationFrame(frame);
    const to = findPlace(next);
    const from = run()?.at ?? findPlace(previous);
    if (from === to || isPageStill() || !isSameBar(next, previous)) {
      setRun(undefined);
      onArrive();
      return;
    }
    const start = { from, at: from, to };
    setRun(start);
    runOn(start, performance.now());
  });

  return {
    shownProgress: () => {
      const { goal, progress } = state();
      const current = run();
      return current ? Math.round((current.at / length()) * goal) : progress;
    },
    filledShare: () => {
      const { goal, progress } = state();
      return (run()?.at ?? (length() * progress) / Math.max(1, goal)) / length();
    },
    ripeness: () => {
      const current = run();
      return current ? 1 - (current.to - current.at) / (current.to - current.from) : 1;
    },
  };
};
