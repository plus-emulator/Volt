import type { Quest } from '@volt/world';

const QUESTS_WITH_FOUR_PICTURES: ReadonlySet<string> = new Set([
  'MOVEITEM',
  'ENTEROTHERSROOM',
  'CHANGEFIGURE',
  'FINDLIFEGUARDTOWER',
  'SCRATCHAPET',
]);

const nameQuestImage = ({ category, imageVersion, name }: Quest, ending: string): string =>
  `Quests/${`${category}_${name}${imageVersion}${ending}`.toLowerCase()}.png`;

export const findQuestImagePath = (quest: Quest): string =>
  nameQuestImage(quest, QUESTS_WITH_FOUR_PICTURES.has(quest.name) ? '_a' : '');

export const findLaterImagePaths = (quest: Quest): readonly string[] =>
  QUESTS_WITH_FOUR_PICTURES.has(quest.name) ? ['_b', '_c', '_d'].map((ending) => nameQuestImage(quest, ending)) : [];
