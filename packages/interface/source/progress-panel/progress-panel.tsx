import { Dynamic } from '@solidjs/web';
import { type Component, createSignal, For, Loading } from 'solid-js';
import { countReady, type ReadyCounts } from '@volt/world';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import { IconChoice } from '../icon-choice/icon-choice.tsx';
import { Panel } from '../panel/panel.tsx';
import { ScrollRow } from '../scroll-row/scroll-row.tsx';
import { AchievementSection } from './achievement-section.tsx';
import { CalendarSection } from './calendar-section.tsx';
import { DailyTaskSection } from './daily-task-section.tsx';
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
  readonly icon: string;
  readonly component: Component<SectionProps>;
  readonly readyName?: keyof ReadyCounts;
}

const ACHIEVEMENTS: Section = { title: 'Achievements', icon: 'achievements', component: AchievementSection };
const CALENDAR: Section = { title: 'Calendar', icon: 'calendar', component: CalendarSection, readyName: 'calendar' };
const SECTIONS: readonly Section[] = [
  ACHIEVEMENTS,
  { title: 'Quests', icon: 'quests', component: QuestSection },
  { title: 'Daily tasks', icon: 'daily-tasks', component: DailyTaskSection, readyName: 'dailyTasks' },
  { title: 'Reward tracks', icon: 'reward-tracks', component: TrackSection, readyName: 'rewardTracks' },
  { title: 'Talents', icon: 'talents', component: TalentSection },
  CALENDAR,
  { title: 'Badge ranking', icon: 'badge-ranking', component: RankingSection },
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
          <ScrollRow>
            <For each={sections()}>
              {(section) => (
                <IconChoice
                  icon={section.icon}
                  title={section.title}
                  isChosen={section === openSection()}
                  onPress={() => setOpenSection(section)}
                >
                  <CountBadge count={section.readyName ? readyCounts()[section.readyName] : 0} label="ready to claim" />
                </IconChoice>
              )}
            </For>
          </ScrollRow>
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
