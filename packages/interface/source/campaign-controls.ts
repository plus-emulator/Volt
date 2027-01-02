import type { HotelCampaigns, Resolutions, RoomCompetition } from '@volt/world';
import type { CampaignTexts } from './campaign-texts.ts';
import type { HotelWidget } from './hotel-widget.ts';

interface CampaignCommands {
  readonly requestCommunityGoal: () => void;
  readonly requestHallOfFame: (goalCode: string) => void;
  readonly voteForSide: (side: 1 | 2) => void;
  readonly requestOnlineGoal: () => void;
  readonly claimOnlineGoalBadge: () => void;
  readonly requestDailyQuest: (isEasy: boolean, index: number) => void;
  readonly activateQuest: (questId: number) => void;
  readonly leaveQuest: () => void;
  readonly requestSeasonalQuests: () => void;
  readonly requestDailyOffer: () => void;
}

interface CompetitionCommands {
  readonly enter: (competitionCode: string, step: 'check' | 'acceptRules' | 'submit' | 'confirm') => void;
  readonly vote: (competitionCode: string) => void;
  readonly visitRoomOf: (competitionCode: string, accountId: number) => void;
  readonly visitRandomRoom: (competitionCode: string) => void;
  readonly visitRoomToEnter: () => void;
  readonly requestEntry: (competitionCode: string) => void;
  readonly close: () => void;
  readonly mute: () => void;
}

interface ResolutionCommands {
  readonly choose: (furnitureId: number, achievementId: number) => void;
  readonly reset: (furnitureId: number) => void;
  readonly close: () => void;
  readonly closeCompleted: () => void;
}

interface DescribedFurniture {
  readonly title: string;
  readonly iconUrl: string;
}

export interface RareTeaser {
  readonly day: number;
  readonly pictureName: string;
  readonly shopPage: string;
}

export interface SeasonalCalendar {
  readonly campaignPrefix: string;
  readonly pointsType: number;
  readonly dayCount: number;
  readonly rareTeasers: readonly RareTeaser[];
}

interface NewPlayerQuests {
  readonly campaign: string;
  readonly delaySeconds: number;
}

export interface CampaignSettings {
  readonly widgets: readonly HotelWidget[];
  readonly shopPages: Readonly<Record<string, string>>;
  readonly seasonalCalendar: SeasonalCalendar | undefined;
  readonly newPlayerQuests: NewPlayerQuests | undefined;
}

export interface CampaignControls {
  readonly campaigns: HotelCampaigns;
  readonly competition: RoomCompetition;
  readonly resolutions: Resolutions;
  readonly commands: CampaignCommands;
  readonly competitionCommands: CompetitionCommands;
  readonly resolutionCommands: ResolutionCommands;
  readonly hasWidgets: boolean;
  readonly hasSeasonalCalendar: boolean;
  readonly hasNewPlayerQuests: boolean;
  readonly loadSettings: () => Promise<CampaignSettings>;
  readonly loadTexts: () => Promise<CampaignTexts>;
  readonly describeFurniture: (className: string) => Promise<DescribedFurniture | undefined>;
}
