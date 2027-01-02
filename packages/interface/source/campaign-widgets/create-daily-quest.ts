import type { Quest } from '@volt/world';
import { type Accessor, createMemo, onSettled } from 'solid-js';
import type { CampaignTexts } from '../campaign-texts.ts';
import { followSource } from '../follow-source.ts';
import { describeQuest } from '../quest-card/describe-quest.ts';
import type { WidgetControls } from './campaign-widget-props.ts';

interface DailyQuestActions {
  readonly accept: () => void;
  readonly showNext: () => void;
  readonly chooseEasy: () => void;
  readonly chooseHard: () => void;
  readonly leave: () => void;
  readonly goToRoom: () => void;
}

export interface DailyQuest extends DailyQuestActions {
  readonly isLoaded: Accessor<boolean>;
  readonly quest: Accessor<Quest | undefined>;
  readonly hasNext: Accessor<boolean>;
  readonly hasBothKinds: Accessor<boolean>;
  readonly name: Accessor<string>;
  readonly caption: Accessor<string>;
  readonly details: Accessor<string>;
}

const BUSY_ROOM_LINK = 'navigator/goto/random_friending_room';
const ALL_DONE = 'landing.view.quest.currenttask.alldone';

export const createDailyQuest = (controls: WidgetControls, readTexts: () => CampaignTexts): DailyQuest => {
  const { campaigns, commands } = controls.campaigns;
  const offer = followSource(campaigns, (source) => source.dailyQuest);
  const describer = createMemo(() => controls.progress.loadQuestDescriber());
  const quest = (): Quest | undefined => offer()?.quest;
  const describe = () => {
    const shown = quest();
    return shown && describeQuest(describer(), shown);
  };
  const readChain = (part: string): string => {
    const shown = quest();
    return shown ? readTexts().read(`quests.${shown.category}.${shown.chainCode}.${part}`) : '';
  };
  let index = 0;
  const request = (isEasy: boolean): void => commands.requestDailyQuest(isEasy, index);
  onSettled(() => request(true));
  return {
    isLoaded: () => offer() !== undefined,
    quest,
    hasNext: () => {
      const { easyCount = 0, hardCount = 0 } = offer() ?? {};
      return (quest()?.isEasy ? easyCount : hardCount) > 1;
    },
    hasBothKinds: () => {
      const { easyCount = 0, hardCount = 0 } = offer() ?? {};
      return easyCount > 0 && hardCount > 0;
    },
    name: () => describe()?.title ?? '',
    caption: () =>
      quest() ? readChain('chaincaption') || (describe()?.title ?? '') : readTexts().read(`${ALL_DONE}.caption`),
    details: () =>
      quest() ? readChain('chaininfo') || (describe()?.text ?? '') : readTexts().read(`${ALL_DONE}.info`),
    accept: () => {
      const shown = quest();
      if (shown) commands.activateQuest(shown.id);
    },
    showNext: () => {
      index += 1;
      request(quest()?.isEasy ?? true);
    },
    chooseEasy: () => request(true),
    chooseHard: () => request(false),
    leave: commands.leaveQuest,
    goToRoom: () => controls.links.follow(BUSY_ROOM_LINK),
  };
};
