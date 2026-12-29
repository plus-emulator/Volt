import type {
  WiredActionOpenedPacket,
  WiredAddonOpenedPacket,
  WiredConditionOpenedPacket,
  WiredContext,
  WiredSelectorOpenedPacket,
  WiredTriggerOpenedPacket,
  WiredVariableOpenedPacket,
} from '@volt/protocol';
import { NO_VARIABLE, type Wired, type WiredBox, type WiredCategory, type WiredSuggestions } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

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
    sharedVariables: [],
    placeholders: [],
    groups: [],
    inputNames: [],
    menuItems: [],
    effectIds: [],
  };
  for (const context of contexts) Object.assign(suggestions, context);
  return suggestions;
};

const readBox = (packet: OpenedPacket, category: WiredCategory): WiredBox => {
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

const WIRED_PACKET_APPLIERS: PacketAppliers<Wired> = {
  wiredTriggerOpened: (wired, packet) => wired.open(readBox(packet, 'trigger')),
  wiredActionOpened: (wired, packet) => {
    const box = readBox(packet, 'action');
    wired.open({ ...box, settings: { ...box.settings, delay: packet.delay } });
  },
  wiredConditionOpened: (wired, packet) => {
    const box = readBox(packet, 'condition');
    const { isNegative, quantified, quantifier } = packet;
    wired.open({ ...box, settings: { ...box.settings, quantifier }, isNegative, quantified });
  },
  wiredSelectorOpened: (wired, packet) => {
    const box = readBox(packet, 'selector');
    const { isFilter, isInverted } = packet;
    wired.open({ ...box, settings: { ...box.settings, isFilter, isInverted } });
  },
  wiredAddonOpened: (wired, packet) => wired.open(readBox(packet, 'addon')),
  wiredVariableOpened: (wired, packet) => wired.open(readBox(packet, 'variable')),
  wiredSaved: (wired) => wired.answer({ kind: 'saved' }),
  wiredRefused: (wired, { details, reason }) =>
    wired.answer({ kind: 'refused', reason, details: new Map(details.map(({ name, value }) => [name, value])) }),
  wiredKeyCreated: (wired, { isReadKey, key }) => wired.answer({ kind: 'keyCreated', isReadKey, key }),
  wiredPermissions: (wired, { canChange }) => wired.allowChanges(canChange),
  wiredVariablesChanged: (wired, packet) => wired.changeVariables(packet),
};

export const applyWiredPacket = <Kind extends keyof PacketByKind>(
  wired: Wired,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => WIRED_PACKET_APPLIERS[kind]?.(wired, packet, performance.now());
