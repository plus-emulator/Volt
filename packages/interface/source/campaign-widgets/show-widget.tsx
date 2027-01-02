import type { Element as SolidElement } from 'solid-js';
import type { HotelWidget } from '../hotel-widget.ts';
import type { CampaignWidgetProps } from './campaign-widget-props.ts';
import { CommunityGoalWidget } from './community-goal.tsx';
import { CustomWidget } from './custom-widget.tsx';
import { DailyQuestWidget } from './daily-quest-widget.tsx';
import { GoalPrizes } from './goal-prizes.tsx';
import { HallOfFame } from './hall-of-fame.tsx';

type WidgetByKind = { readonly [Shown in HotelWidget as Shown['kind']]: Shown };

type WidgetViews = {
  readonly [Kind in keyof WidgetByKind]: (widget: WidgetByKind[Kind], props: CampaignWidgetProps) => SolidElement;
};

const WIDGET_VIEWS: WidgetViews = {
  communityGoal: ({ shopPage }, props) => <CommunityGoalWidget {...props} kind="communityGoal" shopPage={shopPage} />,
  teamGoal: (_widget, props) => <CommunityGoalWidget {...props} kind="teamGoal" />,
  goalVote: (_widget, props) => <CommunityGoalWidget {...props} kind="goalVote" />,
  hallOfFame: ({ competitionCode, goalCode }, props) => (
    <HallOfFame {...props} goalCode={goalCode} competitionCode={competitionCode} />
  ),
  goalPrizes: (_widget, props) => <GoalPrizes {...props} />,
  dailyQuest: (_widget, props) => <DailyQuestWidget {...props} />,
  custom: ({ elements }, props) => <CustomWidget {...props} elements={elements} />,
};

const showKind = <Kind extends keyof WidgetByKind>(
  kind: Kind,
  widget: WidgetByKind[Kind],
  props: CampaignWidgetProps,
): SolidElement => WIDGET_VIEWS[kind](widget, props);

export const showWidget = (widget: HotelWidget, props: CampaignWidgetProps): SolidElement =>
  showKind(widget.kind, widget, props);
