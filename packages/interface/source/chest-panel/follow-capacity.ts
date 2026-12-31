import type { OpenChest } from '@volt/world';
import type { ChestPageProps } from './chest-page-props.ts';
import { followStarter } from './follow-starter.ts';

interface ChestSize {
  readonly step: number;
  readonly mostUpgrades: number;
}

const SIZES: Readonly<Record<OpenChest['kind'], ChestSize>> = {
  credits: { step: 5000, mostUpgrades: 19 },
  furniture: { step: 1000, mostUpgrades: 9 },
};
const STARTER_CAPACITY = 100;

export const followCapacity = (props: ChestPageProps) => {
  const isStarter = followStarter(props);
  const size = () => SIZES[props.chest.kind];
  const level = () => Math.min(props.settings.level, size().mostUpgrades);
  return {
    isStarter,
    step: () => size().step,
    most: () => (isStarter() ? STARTER_CAPACITY : size().step * (level() + 1)),
    upgradesLeft: () => (isStarter() ? 0 : size().mostUpgrades - level()),
  };
};
