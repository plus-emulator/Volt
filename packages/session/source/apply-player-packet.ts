import type { Player } from '@volt/world';
import { judgeName, NAME_ACCEPTED } from './name-outcomes.ts';
import { createApplier } from './packet-appliers.ts';

const CAMERA_PERK = 'CAMERA';
const LARGE_FLOORS_PERK = 'BUILDER_AT_WORK';
const ASK_GUIDES_PERK = 'CALL_ON_HELPERS';
const GUIDE_PERK = 'USE_GUIDE_TOOL';
const GUARDIAN_PERK = 'JUDGE_CHAT_REVIEWS';
const IGNORED = 1;

export const applyPlayerPacket = createApplier<Player>({
  playerDescribed: (player, details) => player.describe(details),
  permissionsListed: (player, { clubLevel, permissions }) => {
    player.changeClubLevel(clubLevel);
    player.permit(permissions.map(({ key }) => key));
  },
  perksListed: (player, { perks }) => {
    const hasPerk = (wanted: string): boolean => perks.some(({ code, isAllowed }) => code === wanted && isAllowed);
    player.grantPerks({
      canUseCamera: hasPerk(CAMERA_PERK),
      canBuildLargeFloors: hasPerk(LARGE_FLOORS_PERK),
      canAskGuides: hasPerk(ASK_GUIDES_PERK),
      canBeGuide: hasPerk(GUIDE_PERK),
      canReviewChats: hasPerk(GUARDIAN_PERK),
    });
  },
  playerChangedFigure: (player, { figure, gender }) => player.changeFigure(figure, gender),
  nameChecked: (player, { name, outcome, suggestions }) =>
    player.checkName({ name, verdict: judgeName(outcome), suggestions }),
  nameChanged: (player, { name, outcome }) => {
    if (outcome === NAME_ACCEPTED) player.changeName(name);
    else player.checkName({ name, verdict: judgeName(outcome), suggestions: [] });
  },
  ignoredListed: (player, { accountIds }) => player.replaceIgnored(accountIds),
  ignoredChanged: (player, { accountId, outcome }) => {
    if (outcome === IGNORED) player.ignore(accountId);
    else player.stopIgnoring(accountId);
  },
});
