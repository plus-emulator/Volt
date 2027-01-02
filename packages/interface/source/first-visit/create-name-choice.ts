import type { NameVerdict, Player } from '@volt/world';
import { createEffect, createSignal } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import { followSource } from '../follow-source.ts';

const PAUSE_BEFORE_CHECK = 500;

export const createNameChoice = (player: Player, checkName: AvatarControls['checkName']) => {
  const ownName = followSource(player, ({ details }) => details?.name ?? '');
  const latestCheck = followSource(player, ({ nameCheck }) => nameCheck);
  const [typedName, setTypedName] = createSignal<string>();
  const name = () => typedName() ?? ownName();
  const verdict = (): NameVerdict | undefined => {
    const check = latestCheck();
    if (check?.name === name()) return check.verdict;
    return name() === ownName() ? 'free' : undefined;
  };
  createEffect(
    () => (name() !== '' && name() !== ownName() ? name() : undefined),
    (asked) => {
      if (asked === undefined) return undefined;
      const timer = setTimeout(() => checkName(asked), PAUSE_BEFORE_CHECK);
      return () => clearTimeout(timer);
    },
  );
  return {
    name,
    verdict,
    type: (typed: string): void => {
      setTypedName(typed);
    },
    refusal: () => {
      const given = verdict();
      return given === 'free' ? undefined : given;
    },
  };
};

export type NameChoice = ReturnType<typeof createNameChoice>;
