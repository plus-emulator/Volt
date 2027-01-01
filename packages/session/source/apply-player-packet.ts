import type { NameVerdict, Player } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

const CAMERA_PERK = 'CAMERA';
const LARGE_FLOORS_PERK = 'BUILDER_AT_WORK';
const ASK_GUIDES_PERK = 'CALL_ON_HELPERS';
const GUIDE_PERK = 'USE_GUIDE_TOOL';
const GUARDIAN_PERK = 'JUDGE_CHAT_REVIEWS';
const IGNORED = 1;
const NAME_VERDICTS: Readonly<Record<number, NameVerdict>> = { 0: 'free', 2: 'short', 3: 'long', 5: 'taken' };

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
    player.checkName({ name, verdict: NAME_VERDICTS[outcome] ?? 'invalid', suggestions }),
  nameChanged: (player, { name }) => player.changeName(name),
  ignoredListed: (player, { accountIds }) => player.replaceIgnored(accountIds),
  ignoredChanged: (player, { accountId, outcome }) => {
    if (outcome === IGNORED) player.ignore(accountId);
    else player.stopIgnoring(accountId);
  },
});
