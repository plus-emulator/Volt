import type { OwnGroup } from '@volt/world';
import { type Accessor, createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';

export interface GroupChoice {
  readonly groups: Accessor<readonly OwnGroup[]>;
  readonly group: Accessor<OwnGroup | undefined>;
  readonly choose: (groupId: number) => void;
  readonly found: () => void;
}

export const chooseGroup = (
  { commands, groups: source }: GroupControls,
  canBuyFor: (group: OwnGroup) => boolean,
): GroupChoice => {
  const [chosenId, choose] = createSignal(0);
  const groups = followSource(source, ({ own }) => own?.filter(canBuyFor) ?? []);
  onSettled(commands.requestOwn);
  return {
    groups,
    group: () => groups().find(({ id }) => id === chosenId()) ?? groups()[0],
    choose,
    found: commands.prepareFounding,
  };
};
