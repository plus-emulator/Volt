import type { CampaignControls } from '@volt/interface';
import type { ControlSources } from '../controls/hotel-controls.ts';
import { followGuide } from './follow-guide.ts';
import { offerInspection } from './offer-inspection.ts';

export interface RuleSources extends Pick<ControlSources, 'contributions' | 'session' | 'stage' | 'world'> {
  readonly campaigns: CampaignControls;
}

const askBeforeRemovingVariables = ({ contributions, session, world }: RuleSources): void => {
  const { removal } = world.wiredRoom;
  let removeQuestion: (() => void) | undefined;
  removal.subscribe(() => {
    removeQuestion?.();
    removeQuestion = undefined;
    const { furniture } = removal;
    if (!furniture) return;
    removeQuestion = contributions.questions.add({
      id: 'variable-removal',
      title: { key: 'wiredfurni.variables.pickup.title' },
      text: { key: 'wiredfurni.variables.pickup.body' },
      acceptTitle: { key: 'generic.ok' },
      declineTitle: { key: 'generic.cancel' },
      field: undefined,
      onAnswer: (answer) => session.furniture.answerPickUp(furniture, answer !== undefined),
    });
  });
};

const askBeforeHiding = ({ contributions, session, world: { warehouse } }: RuleSources): void => {
  let removeQuestion: (() => void) | undefined;
  warehouse.subscribe(() => {
    if (!warehouse.hidingPlacement) {
      removeQuestion?.();
      removeQuestion = undefined;
      return;
    }
    removeQuestion ??= contributions.questions.add({
      id: 'hide-room',
      title: { key: 'generic.alert.title' },
      text: { key: 'room.confirm.hide_room' },
      acceptTitle: { key: 'generic.ok' },
      declineTitle: { key: 'generic.cancel' },
      field: undefined,
      onAnswer: (answer) => session.panelCommands.warehouse.answerHiding(answer !== undefined),
    });
  });
};

const giveNewPlayerQuests = async (sources: RuleSources): Promise<void> => {
  const { startNewPlayerQuests } = await import('./new-player-quests.ts');
  await startNewPlayerQuests(sources);
};

const openFirstCalendar = async (sources: RuleSources): Promise<void> => {
  const { openCalendarOfDay } = await import('./calendar-of-day.ts');
  openCalendarOfDay(sources);
};

export const startRoomRules = (sources: RuleSources): void => {
  askBeforeRemovingVariables(sources);
  askBeforeHiding(sources);
  followGuide(sources);
  offerInspection(sources);
  if (sources.campaigns.hasSeasonalCalendar) void openFirstCalendar(sources);
  if (sources.campaigns.hasNewPlayerQuests) void giveNewPlayerQuests(sources);
};
