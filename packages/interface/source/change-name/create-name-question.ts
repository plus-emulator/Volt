import type { NameCheck, Player } from '@volt/world';
import { createMemo, createSignal } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import { followSource } from '../follow-source.ts';

interface AskedName {
  readonly name: string;
  readonly isPicked: boolean;
  readonly earlierCheck: NameCheck | undefined;
}

export const createNameQuestion = (player: Player, avatar: Pick<AvatarControls, 'checkName'>) => {
  const latestCheck = followSource(player, ({ nameCheck }) => nameCheck);
  const [question, setQuestion] = createSignal<AskedName>();
  const answer = createMemo(() => {
    const check = latestCheck();
    const asked = question();
    return check !== asked?.earlierCheck && check?.name === asked?.name ? check : undefined;
  });
  const ask = (name: string, isPicked: boolean): void => {
    setQuestion({ name, isPicked, earlierCheck: latestCheck() });
    avatar.checkName(name);
  };
  return {
    answer,
    isChecking: () => question() !== undefined && !answer(),
    pickedName: () => (question()?.isPicked && answer()?.verdict === 'free' ? answer()?.name : undefined),
    check: (name: string) => ask(name, false),
    pick: (name: string): void => {
      if (answer()?.verdict !== 'free' || answer()?.name !== name) ask(name, true);
      else setQuestion((asked) => asked && { ...asked, isPicked: true });
    },
    forget: () => setQuestion(undefined),
  };
};

export type NameQuestion = ReturnType<typeof createNameQuestion>;
