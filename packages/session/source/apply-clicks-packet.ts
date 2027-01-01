import { type Announcements, type ClickRules, readPick, type Wired, type WiredRoom } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

interface ClicksWorld {
  readonly announcements: Announcements;
  readonly wired: Wired;
  readonly wiredRoom: WiredRoom;
}

const AVATAR_RULES: readonly ClickRules['avatars'][] = ['usual', 'walkBehind', 'passThrough'];
const FURNITURE_PASSES_THROUGH = 1;

const offerPause = ({ announcements, wiredRoom: { clicks } }: ClicksWorld): void => {
  if (clicks.hasUsualRules) return;
  const offer = announcements.shown.find(({ kind }) => kind === 'clicksPausable');
  if (offer && clicks.isPauseOffered) return;
  if (offer) announcements.dismiss(offer);
  clicks.offerPause();
  announcements.add({ kind: 'clicksPausable', clicks });
};

const announceRules = (world: ClicksWorld): void => {
  const { hasUsualRules, isPaused } = world.wiredRoom.clicks;
  if (world.wired.canChange && !hasUsualRules && !isPaused) offerPause(world);
  else world.announcements.add({ kind: 'clicksChanged', isIgnored: isPaused && !hasUsualRules });
};

export const applyClicksPacket = createApplier<ClicksWorld>({
  wiredEnvironmentChanged: ({ wiredRoom }, { isAnsweringClicks }) => wiredRoom.clicks.expectAnswers(isAnsweringClicks),
  wiredPermissions: (world, { canChange }) => {
    if (canChange) offerPause(world);
    else world.wiredRoom.clicks.endPause();
  },
  clickRulesChanged: (world, { avatarClicks, furnitureClicks }) => {
    const rules: ClickRules = {
      avatars: AVATAR_RULES[avatarClicks] ?? 'usual',
      furniture: furnitureClicks === FURNITURE_PASSES_THROUGH ? 'passThrough' : 'usual',
    };
    if (world.wiredRoom.clicks.changeRules(rules)) announceRules(world);
  },
  teamGameChanged: ({ wiredRoom }, { isPlaying }) => wiredRoom.clicks.playTeamGame(isPlaying),
  avatarClickAnswered: ({ wiredRoom }, { entries, ...answer }) => wiredRoom.clicks.answerAvatar(answer, entries),
  furnitureClickAnswered: ({ wiredRoom }, { entries, furnitureId }) =>
    wiredRoom.clicks.openMenu({ holder: readPick(furnitureId), entries, canSelectHolder: false }),
});
