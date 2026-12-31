import { type ClickRules, type Clicks, readPick } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

const AVATAR_RULES: readonly ClickRules['avatars'][] = ['usual', 'walkBehind', 'passThrough'];
const FURNITURE_RULES: readonly ClickRules['furniture'][] = ['usual', 'passThrough'];

export const applyClicksPacket = createApplier<Clicks>({
  wiredEnvironmentChanged: (clicks, { isAnsweringClicks }) => clicks.expectAnswers(isAnsweringClicks),
  clickRulesChanged: (clicks, { avatarClicks, furnitureClicks }) =>
    clicks.changeRules({
      avatars: AVATAR_RULES[avatarClicks] ?? 'usual',
      furniture: FURNITURE_RULES[furnitureClicks] ?? 'usual',
    }),
  teamGameChanged: (clicks, { isPlaying }) => clicks.playTeamGame(isPlaying),
  avatarClickAnswered: (clicks, { entries, ...answer }) => clicks.answerAvatar(answer, entries),
  furnitureClickAnswered: (clicks, { entries, furnitureId }) =>
    clicks.openMenu({ holder: readPick(furnitureId), entries, canSelectHolder: false }),
});
