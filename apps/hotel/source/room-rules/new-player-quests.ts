import type { RuleSources } from './room-rules.ts';

const MILLISECONDS_PER_SECOND = 1000;

export const startNewPlayerQuests = async ({ campaigns, session, world: { room } }: RuleSources): Promise<void> => {
  const { newPlayerQuests } = await campaigns.loadSettings();
  if (!newPlayerQuests) return;
  const { campaign, delaySeconds } = newPlayerQuests;
  const startTimer = (): void => {
    if (room.visit.phase !== 'inside') return;
    stopWaiting();
    setTimeout(
      () => session.panelCommands.campaigns.startQuestCampaign(campaign),
      delaySeconds * MILLISECONDS_PER_SECOND,
    );
  };
  const stopWaiting = room.subscribe(startTimer);
  startTimer();
};
