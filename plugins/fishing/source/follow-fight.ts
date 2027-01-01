import { type Accessor, createSignal, onSettled } from 'solid-js';
import type { Fight } from './fight.ts';

interface FightProgress {
  readonly hint: Accessor<'hooked' | 'hint' | 'over'>;
  readonly isLit: Accessor<boolean>;
  readonly isDashing: Accessor<boolean>;
}

const HOOKED_MILLISECONDS = 900;
const MEASURE_MILLISECONDS = 500;

export const followFight = (fight: Fight, onDraw: () => void, onEnd: (isCaught: boolean) => void): FightProgress => {
  const [hint, setHint] = createSignal<'hooked' | 'hint' | 'over'>('hooked');
  const [isLit, setIsLit] = createSignal(true);
  const [isDashing, setIsDashing] = createSignal(false);

  onSettled(() => {
    let drawnAt = performance.now();
    const startAt = drawnAt + HOOKED_MILLISECONDS;
    const draw = (now: number): void => {
      const hasStarted = now >= startAt;
      const ending = hasStarted ? fight.advance(now - drawnAt) : undefined;
      drawnAt = now;
      onDraw();
      setIsLit(fight.isLit);
      setIsDashing(fight.isDashing);
      if (hasStarted) setHint(ending ? 'over' : 'hint');
      if (ending) onEnd(ending === 'caught');
      else frame = requestAnimationFrame(draw);
    };
    let frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  });

  return { hint, isDashing, isLit };
};

export const followPointer = (fight: Fight, water: Accessor<HTMLElement | undefined>): void => {
  let rectangle = new DOMRect(0, 0, 1);
  let measuredAt = Number.NEGATIVE_INFINITY;
  const aim = ({ clientX, timeStamp }: PointerEvent): void => {
    if (timeStamp - measuredAt > MEASURE_MILLISECONDS) {
      rectangle = water()?.getBoundingClientRect() ?? rectangle;
      measuredAt = timeStamp;
    }
    fight.aim((clientX - rectangle.left) / rectangle.width);
  };
  onSettled(() => {
    const listening = new AbortController();
    window.addEventListener('pointerdown', aim, { signal: listening.signal });
    window.addEventListener('pointermove', aim, { signal: listening.signal });
    return () => listening.abort();
  });
};
