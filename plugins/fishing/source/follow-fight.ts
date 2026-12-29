import { type Accessor, createSignal, onSettled } from 'solid-js';
import type { Fight } from './fight.ts';

interface FightProgress {
  readonly hint: Accessor<'hooked' | 'hint' | 'over'>;
  readonly isLit: Accessor<boolean>;
}

const HOOKED_MILLISECONDS = 900;

export const followFight = (fight: Fight, onDraw: () => void, onEnd: (isCaught: boolean) => void): FightProgress => {
  const [hint, setHint] = createSignal<'hooked' | 'hint' | 'over'>('hooked');
  const [isLit, setIsLit] = createSignal(true);

  onSettled(() => {
    let drawnAt = performance.now();
    const startAt = drawnAt + HOOKED_MILLISECONDS;
    const draw = (now: number): void => {
      const hasStarted = now >= startAt;
      const ending = hasStarted ? fight.advance(now - drawnAt) : undefined;
      drawnAt = now;
      onDraw();
      setIsLit(fight.isLit);
      if (hasStarted) setHint(ending ? 'over' : 'hint');
      if (ending) onEnd(ending === 'caught');
      else frame = requestAnimationFrame(draw);
    };
    let frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  });

  return { hint, isLit };
};

export const followPointer = (fight: Fight, water: Accessor<HTMLElement | undefined>): void => {
  const aim = ({ clientX }: PointerEvent): void => {
    const { left = 0, width = 1 } = water()?.getBoundingClientRect() ?? {};
    fight.aim((clientX - left) / width);
  };
  onSettled(() => {
    const listening = new AbortController();
    window.addEventListener('pointerdown', aim, { signal: listening.signal });
    window.addEventListener('pointermove', aim, { signal: listening.signal });
    return () => listening.abort();
  });
};
