import type {
  WiredActionOpenedPacket,
  WiredAddonOpenedPacket,
  WiredConditionOpenedPacket,
  WiredContext,
  WiredSelectorOpenedPacket,
  WiredTriggerOpenedPacket,
  WiredVariableOpenedPacket,
} from '@volt/protocol';
import { NO_VARIABLE, type WiredBox, type WiredCategory, type WiredSuggestions } from '@volt/world';

type OpenedPacket =
  | WiredActionOpenedPacket
  | WiredAddonOpenedPacket
  | WiredConditionOpenedPacket
  | WiredSelectorOpenedPacket
  | WiredTriggerOpenedPacket
  | WiredVariableOpenedPacket;

const PLAIN_FOOTER = { delay: 0, quantifier: 0, isFilter: false, isInverted: false };

const readSuggestions = (contexts: readonly WiredContext[]): WiredSuggestions => {
  const suggestions: WiredSuggestions = {
    variablesHash: undefined,
    roomValue: undefined,
    sharedVariables: [],
    placeholders: [],
    groups: [],
    inputNames: [],
    menuItems: [],
    effectIds: [],
    leaderboard: undefined,
  };
  for (const context of contexts) Object.assign(suggestions, context);
  return suggestions;
};

export const readWiredBox = (packet: OpenedPacket, category: WiredCategory): WiredBox => {
  const { box, contexts, rules, usualNumbers } = packet;
  const { code, furnitureId, furnitureSources, mostPicks, numbers, picks, playerSources, secondPicks, text } = box;
  return {
    category,
    code,
    furnitureId,
    settings: {
      ...PLAIN_FOOTER,
      picks,
      secondPicks,
      numbers,
      text,
      variableIds: box.variableIds,
      furnitureSources,
      playerSources,
    },
    usualSettings: {
      ...PLAIN_FOOTER,
      picks: [],
      secondPicks: [],
      numbers: usualNumbers,
      text: '',
      variableIds: box.variableIds.map(() => NO_VARIABLE),
      furnitureSources: rules.usualFurnitureSources,
      playerSources: rules.usualPlayerSources,
    },
    furnitureChoices: rules.furnitureSources.map(({ values }) => values),
    playerChoices: rules.playerSources.map(({ values }) => values),
    mostPicks,
    canPickWalls: rules.canPickWalls,
    quantified: 0,
    isNegative: false,
    suggestions: readSuggestions(contexts),
  };
};
