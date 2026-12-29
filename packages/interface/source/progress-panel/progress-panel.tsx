import { Dynamic } from '@solidjs/web';
import { type Component, createSignal, For, Loading } from 'solid-js';
import { countReady, type ReadyCounts } from '@volt/world';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { AchievementSection } from './achievement-section.tsx';
import { CalendarSection } from './calendar-section.tsx';
import { DailyTaskSection } from './daily-task-section.tsx';
import { EarningsSection } from './earnings-section.tsx';
import styles from './progress-panel.module.css';
import { QuestSection } from './quest-section.tsx';
import { RankingSection } from './ranking-section.tsx';
import type { SectionProps } from './section-props.ts';
import { TalentSection } from './talent-section.tsx';
import { TrackSection } from './track-section.tsx';

interface ProgressPanelProps extends SectionProps {
  readonly onClose: () => void;
}

interface Section {
  readonly title: string;
  readonly component: Component<SectionProps>;
  readonly readyName?: keyof ReadyCounts;
}

const ACHIEVEMENTS: Section = { title: 'Achievements', component: AchievementSection };
const CALENDAR: Section = { title: 'Calendar', component: CalendarSection, readyName: 'calendar' };
const SECTIONS: readonly Section[] = [
  ACHIEVEMENTS,
  { title: 'Quests', component: QuestSection },
  { title: 'Daily tasks', component: DailyTaskSection, readyName: 'dailyTasks' },
  { title: 'Reward tracks', component: TrackSection, readyName: 'rewardTracks' },
  { title: 'Talents', component: TalentSection },
  CALENDAR,
  { title: 'Badge ranking', component: RankingSection },
  { title: 'Earnings', component: EarningsSection, readyName: 'earnings' },
];

export const ProgressPanel = (props: ProgressPanelProps) => {
  const [openSection, setOpenSection] = createSignal(ACHIEVEMENTS);
  const readyCounts = followSource(props.controls.progress, countReady);
  const hasCalendar = followSource(props.controls.progress, ({ calendar }) => calendar !== undefined);
  const sections = () => SECTIONS.filter((section) => section !== CALENDAR || hasCalendar());
  return (
    <Panel title="Progress" onClose={props.onClose}>
      <div class={styles['progress']}>
        <nav class={styles['sections']} aria-label="Sections">
          <For each={sections()}>
            {(section) => (
              <PushButton isPressed={section === openSection()} onPress={() => setOpenSection(section)}>
                {section.title}
                <CountBadge count={section.readyName ? readyCounts()[section.readyName] : 0} label="ready to claim" />
              </PushButton>
            )}
          </For>
        </nav>
        <section class={styles['section']} aria-label={openSection().title}>
          <Loading fallback={<p>Loading…</p>}>
            <Dynamic
              component={openSection().component}
              controls={props.controls}
              loadPortrait={props.loadPortrait}
              onOpenProfile={props.onOpenProfile}
            />
          </Loading>
        </section>
      </div>
    </Panel>
  );
};
