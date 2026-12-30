import { dynamic } from '@solidjs/web';
import { type Component, createSignal, For, Loading } from 'solid-js';
import { countReady, type ReadyCounts } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import { IconChoice } from '../icon-choice/icon-choice.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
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
  readonly wantedSection: string | undefined;
  readonly onClose: () => void;
}

interface Section {
  readonly title: string;
  readonly name: string;
  readonly component: Component<SectionProps>;
  readonly readyName?: keyof ReadyCounts;
}

const ACHIEVEMENTS: Section = { title: 'Achievements', name: 'achievements', component: AchievementSection };
const CALENDAR: Section = { title: 'Calendar', name: 'calendar', component: CalendarSection, readyName: 'calendar' };
const SECTIONS: readonly Section[] = [
  ACHIEVEMENTS,
  { title: 'Quests', name: 'quests', component: QuestSection },
  { title: 'Daily tasks', name: 'daily-tasks', component: DailyTaskSection, readyName: 'dailyTasks' },
  { title: 'Reward tracks', name: 'reward-tracks', component: TrackSection, readyName: 'rewardTracks' },
  { title: 'Talents', name: 'talents', component: TalentSection },
  CALENDAR,
  { title: 'Badge ranking', name: 'badge-ranking', component: RankingSection },
];

const ACHIEVEMENT_RULES: WindowRules = { place: ['center', 20] };
const SECTION_RULES: WindowRules = { place: 'center' };

export const ProgressPanel = (props: ProgressPanelProps) => {
  loadPanelArt('progress');
  const [openSection, setOpenSection] = createSignal<Section>(
    (previous) => SECTIONS.find(({ name }) => name === props.wantedSection) ?? previous ?? ACHIEVEMENTS,
  );
  const OpenSection = dynamic(() => openSection().component);
  const readyCounts = followSource(props.controls.progress, countReady);
  const hasCalendar = followSource(props.controls.progress, ({ calendar }) => calendar !== undefined);
  const sections = () => SECTIONS.filter((section) => section !== CALENDAR || hasCalendar());
  return (
    <Panel
      title="Progress"
      frame={openSection().name === 'reward-tracks' ? 'track-blue' : undefined}
      rules={openSection().name === 'achievements' ? ACHIEVEMENT_RULES : SECTION_RULES}
      onClose={props.onClose}
    >
      <div class={styles['progress']}>
        <nav class={styles['sections']} aria-label="Sections">
          <ScrollRow>
            <For each={sections()}>
              {(section) => (
                <IconChoice
                  icon={<ArtIcon name={section.name} title="" />}
                  title={section.title}
                  isPressed={section === openSection()}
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
            <OpenSection controls={props.controls} onOpenProfile={props.onOpenProfile} />
          </Loading>
        </section>
      </div>
    </Panel>
  );
};
