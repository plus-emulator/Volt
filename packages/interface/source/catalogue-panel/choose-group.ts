import type { OwnGroup } from '@volt/world';
import { type Accessor, createMemo, createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';

export const FORUM_LAYOUT = 'guild_forum';

export interface GroupChoice {
  readonly groups: Accessor<readonly OwnGroup[]>;
  readonly group: Accessor<OwnGroup | undefined>;
  readonly choose: (groupId: number) => void;
}

export const chooseGroup = (
  { commands, groups: source }: GroupControls,
  canBuyFor: (group: OwnGroup) => boolean,
): GroupChoice => {
  const [chosenId, choose] = createSignal(0);
  const own = followSource(source, (known) => known.own);
  const groups = createMemo(() => own()?.filter(canBuyFor) ?? []);
  onSettled(commands.requestOwn);
  return {
    groups,
    group: () =>
      groups().find(({ id }) => id === chosenId()) ?? groups().find(({ isFavourite }) => isFavourite) ?? groups()[0],
    choose,
  };
};
