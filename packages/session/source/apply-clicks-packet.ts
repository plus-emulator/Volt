import { type Announcements, type ClickRules, readPick, type Wired, type WiredRoom } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

interface ClicksWorld {
  readonly announcements: Announcements;
  readonly wired: Wired;
  readonly wiredRoom: WiredRoom;
}

const AVATAR_RULES: readonly ClickRules['avatars'][] = ['usual', 'walkBehind', 'passThrough'];
const FURNITURE_PASSES_THROUGH = 1;

const announceRules = ({ announcements, wiredRoom: { clicks } }: ClicksWorld): void => {
  const isIgnored = clicks.isPaused && !clicks.hasUsualRules;
  if (isIgnored || clicks.hasUsualRules || !clicks.canPause) {
    announcements.add({ kind: 'clicksChanged', isIgnored });
  } else if (!announcements.shown.some(({ kind }) => kind === 'clicksPausable')) {
    announcements.add({ kind: 'clicksPausable', clicks });
  }
};

export const applyClicksPacket = createApplier<ClicksWorld>({
  wiredEnvironmentChanged: ({ wiredRoom }, { isAnsweringClicks }) => wiredRoom.clicks.expectAnswers(isAnsweringClicks),
  clickRulesChanged: (world, { avatarClicks, furnitureClicks }) => {
    const rules: ClickRules = {
      avatars: AVATAR_RULES[avatarClicks] ?? 'usual',
      furniture: furnitureClicks === FURNITURE_PASSES_THROUGH ? 'passThrough' : 'usual',
    };
    if (world.wiredRoom.clicks.changeRules(rules, world.wired.canChange)) announceRules(world);
  },
  teamGameChanged: ({ wiredRoom }, { isPlaying }) => wiredRoom.clicks.playTeamGame(isPlaying),
  avatarClickAnswered: ({ wiredRoom }, { entries, ...answer }) => wiredRoom.clicks.answerAvatar(answer, entries),
  furnitureClickAnswered: ({ wiredRoom }, { entries, furnitureId }) =>
    wiredRoom.clicks.openMenu({ holder: readPick(furnitureId), entries, canSelectHolder: false }),
});
