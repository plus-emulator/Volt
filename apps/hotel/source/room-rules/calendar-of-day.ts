import type { RuleSources } from './room-rules.ts';

const CALENDAR_LINK = 'quests';

export const openCalendarOfDay = ({ campaigns: { campaigns }, session, stage }: RuleSources): void => {
  let isAsked = false;
  const follow = (): void => {
    if (!campaigns.isFirstLoginOfDay) return;
    if (!isAsked) {
      isAsked = true;
      session.panelCommands.campaigns.requestSeasonalQuests();
      return;
    }
    if (!campaigns.seasonalQuests) return;
    stopFollowing();
    if (campaigns.seasonalQuests.length > 0) stage.links.follow(CALENDAR_LINK);
  };
  const stopFollowing = campaigns.subscribe(follow);
  follow();
};
