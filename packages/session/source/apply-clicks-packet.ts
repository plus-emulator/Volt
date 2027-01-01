import { type Announcements, type ClickRules, readPick, type Wired, type WiredRoom } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

interface ClicksWorld {
  readonly announcements: Announcements;
  readonly wired: Wired;
  readonly wiredRoom: WiredRoom;
}

const AVATAR_RULES: readonly ClickRules['avatars'][] = ['usual', 'walkBehind', 'passThrough'];
const FURNITURE_RULES: readonly ClickRules['furniture'][] = ['usual', 'passThrough'];

const announceRules = ({ announcements, wiredRoom: { clicks } }: ClicksWorld): void => {
  if (clicks.isPaused || clicks.hasUsualRules || !clicks.canPause) {
    announcements.add({ kind: 'clicksChanged', isIgnored: clicks.isPaused && !clicks.hasUsualRules });
  } else if (!announcements.shown.some(({ kind }) => kind === 'clicksPausable')) {
    announcements.add({ kind: 'clicksPausable', clicks });
  }
};

export const applyClicksPacket = createApplier<ClicksWorld>({
  wiredEnvironmentChanged: ({ wiredRoom }, { isAnsweringClicks }) => wiredRoom.clicks.expectAnswers(isAnsweringClicks),
  clickRulesChanged: (world, { avatarClicks, furnitureClicks }) => {
    const rules: ClickRules = {
      avatars: AVATAR_RULES[avatarClicks] ?? 'usual',
      furniture: FURNITURE_RULES[furnitureClicks] ?? 'usual',
    };
    if (world.wiredRoom.clicks.changeRules(rules, world.wired.canChange)) announceRules(world);
  },
  teamGameChanged: ({ wiredRoom }, { isPlaying }) => wiredRoom.clicks.playTeamGame(isPlaying),
  avatarClickAnswered: ({ wiredRoom }, { entries, ...answer }) => wiredRoom.clicks.answerAvatar(answer, entries),
  furnitureClickAnswered: ({ wiredRoom }, { entries, furnitureId }) =>
    wiredRoom.clicks.openMenu({ holder: readPick(furnitureId), entries, canSelectHolder: false }),
});
