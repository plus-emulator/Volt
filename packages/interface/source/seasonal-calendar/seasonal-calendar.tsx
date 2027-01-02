import type { Quest } from '@volt/world';
import { createMemo, createSignal, lazy, onSettled, Show } from 'solid-js';
import type { CampaignControls, SeasonalCalendar as CalendarSettings } from '../campaign-controls.ts';
import type { CampaignTexts } from '../campaign-texts.ts';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { ProgressDescriber } from '../progress-controls.ts';
import type { ProgressPanelProps } from '../progress-window/progress-panel-props.ts';
import { CalendarStrip } from './calendar-strip.tsx';
import { followDateChange } from './follow-date-change.ts';
import { findToday, listCalendarDays } from './list-calendar-days.ts';
import { OfferPromo } from './offer-promo.tsx';
import { RareTeasers } from './rare-teasers.tsx';
import styles from './seasonal-calendar.module.css';

const QuestDetails = lazy(() => import('../quest-card/quest-details.tsx'), { export: 'QuestDetails' });

interface SeasonalCalendarProps extends ProgressPanelProps {
  readonly settings: CalendarSettings;
}

const requestDay = ({ requestDailyOffer, requestSeasonalQuests }: CampaignControls['commands']): void => {
  requestSeasonalQuests();
  requestDailyOffer();
};

const CALENDAR_RULES: WindowRules = { size: [642, 'auto'], place: 'center', margins: [33, 1, 8] };

interface CalendarFooterProps extends Pick<SeasonalCalendarProps, 'controls' | 'settings'> {
  readonly today: number;
  readonly texts: CampaignTexts;
  readonly locatePicture: (name: string) => string;
}

const CalendarFooter = (props: CalendarFooterProps) => (
  <div class={styles['footer']}>
    <OfferPromo pointsType={props.settings.pointsType} texts={props.texts} controls={props.controls} />
    <RareTeasers
      teasers={props.settings.rareTeasers}
      today={props.today}
      texts={props.texts}
      links={props.controls.links}
      locatePicture={props.locatePicture}
    />
  </div>
);

interface OpenedQuestProps extends Pick<SeasonalCalendarProps, 'controls' | 'onClose'> {
  readonly quest: Quest | undefined;
  readonly describe: ProgressDescriber;
}

const OpenedQuest = (props: OpenedQuestProps) => (
  <LoadedPanel when={props.quest}>
    {(quest) => (
      <QuestDetails quest={quest()} describe={props.describe} controls={props.controls} onClose={props.onClose} />
    )}
  </LoadedPanel>
);

export const SeasonalCalendar = (props: SeasonalCalendarProps) => {
  loadPanelArt('seasonal-calendar');
  const { campaigns, commands, loadTexts } = props.controls.campaigns;
  const quests = followSource(campaigns, (source) => source.seasonalQuests);
  const texts = createMemo(() => loadTexts());
  const describer = createMemo(() => props.controls.progress.loadQuestDescriber());
  const [detailedId, setDetailedId] = createSignal<number>();
  const locatePicture = (name: string): string =>
    props.controls.locateImage(`${props.settings.campaignPrefix}_quest_calendar/${name}.png`);
  onSettled(() => {
    requestDay(commands);
    return followDateChange(() => requestDay(commands));
  });
  return (
    <Panel
      title={texts().read(`quests.${props.settings.campaignPrefix}.title`)}
      rules={CALENDAR_RULES}
      onClose={props.onClose}
    >
      <div class={styles['page']}>
        <Show when={quests()} fallback={<div class={styles['waiting']} />}>
          {(listed) => (
            <CalendarStrip
              days={listCalendarDays(listed(), props.settings.dayCount)}
              today={findToday(listed())}
              dayCount={props.settings.dayCount}
              nameDay={(number) => describer()(`quests.${props.settings.campaignPrefix}_${number}`).title}
              locatePicture={locatePicture}
              onOpen={(quest) => setDetailedId(quest.id)}
            />
          )}
        </Show>
        <CalendarFooter
          settings={props.settings}
          today={findToday(quests() ?? [])}
          texts={texts()}
          controls={props.controls}
          locatePicture={locatePicture}
        />
      </div>
      <OpenedQuest
        quest={quests()?.find(({ id }) => id > 0 && id === detailedId())}
        describe={describer()}
        controls={props.controls}
        onClose={() => setDetailedId(undefined)}
      />
    </Panel>
  );
};
