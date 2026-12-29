import type { Quest } from '@volt/world';

const QUESTS_WITH_FOUR_PICTURES: ReadonlySet<string> = new Set([
  'MOVEITEM',
  'ENTEROTHERSROOM',
  'CHANGEFIGURE',
  'FINDLIFEGUARDTOWER',
  'SCRATCHAPET',
]);

export const findQuestImagePath = ({ category, imageVersion, name }: Quest): string => {
  const firstPicture = QUESTS_WITH_FOUR_PICTURES.has(name) ? '_a' : '';
  const pictureName = `${category}_${name}${imageVersion}${firstPicture}`;
  return `Quests/${pictureName.toLowerCase()}.png`;
};
