import { onSettled } from 'solid-js';
import type { ChosenDuties, GuideControls } from '../guide-controls.ts';

interface DutyWatchProps {
  readonly commands: Pick<GuideControls['commands'], 'changeDuty'>;
  readonly duties: ChosenDuties;
}

const LONGEST_IDLE_MILLISECONDS = 300_000;
const CHECK_MILLISECONDS = 10_000;
const ACTIONS = ['pointerdown', 'pointermove', 'keydown', 'wheel'] as const;

export const DutyWatch = (props: DutyWatchProps) => {
  onSettled(() => {
    let lastActionAt = performance.now();
    const notice = (): void => {
      lastActionAt = performance.now();
    };
    const timer = setInterval(() => {
      if (performance.now() - lastActionAt >= LONGEST_IDLE_MILLISECONDS) props.commands.changeDuty(false, props.duties);
    }, CHECK_MILLISECONDS);
    for (const action of ACTIONS) addEventListener(action, notice, { passive: true });
    return () => {
      clearInterval(timer);
      for (const action of ACTIONS) removeEventListener(action, notice);
    };
  });
  return undefined;
};
