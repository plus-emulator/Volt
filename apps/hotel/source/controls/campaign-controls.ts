import type { CampaignControls } from '@volt/interface';
import { keepLoaded } from '../hotel-files/keep-loaded.ts';
import type { ControlSources } from './hotel-controls.ts';
import { describeByClassName } from './hotel-news-controls.ts';

export const createCampaignControls = (sources: ControlSources): CampaignControls => {
  const { session, texts, world } = sources;
  const settings = sources.settings.campaigns ?? {};
  return {
    campaigns: world.hotelCampaigns,
    competition: world.roomCompetition,
    resolutions: world.resolutions,
    commands: session.panelCommands.campaigns,
    competitionCommands: session.panelCommands.competition,
    resolutionCommands: session.panelCommands.resolutions,
    hasWidgets: 'widgets' in settings,
    hasNewPlayerQuests: 'newPlayerQuests' in settings,
    hasSeasonalCalendar: 'seasonalCalendar' in settings,
    loadSettings: keepLoaded(async () => {
      const { readCampaignSettings } = await import('../hotel-files/read-campaign-settings.ts');
      return readCampaignSettings(settings);
    }),
    loadTexts: keepLoaded(async () => {
      const { createCampaignTexts } = await import('@volt/interface/campaign-texts');
      return createCampaignTexts(await texts.loadCampaignTexts());
    }),
    describeFurniture: describeByClassName(sources),
  };
};
