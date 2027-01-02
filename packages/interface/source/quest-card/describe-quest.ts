import type { Quest } from '@volt/world';
import type { ProgressDescriber, ProgressText } from '../progress-controls.ts';

export const describeQuest = (describe: ProgressDescriber, { category, name }: Quest): ProgressText =>
  describe(`quests.${category}.${name}`);
