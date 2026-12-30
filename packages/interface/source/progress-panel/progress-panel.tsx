import { dynamic } from '@solidjs/web';
import { type Component, createSignal, For, Loading, Show } from 'solid-js';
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
import { DailyTaskSection } from './daily-task-section.tsx';
import styles from './progress-panel.module.css';
import { QuestSection } from './quest-section.tsx';
import { RankingSection } from './ranking-section.tsx';
import type { SectionProps } from './section-props.ts';
import { TalentSection } from './talent-section.tsx';
import { TrackSection } from './track-section.tsx';

interface ProgressPanelProps extends SectionProps {
  readonly wantedSection: string | undefined;
  readonly onOpenCalendar: () => void;
  readonly onClose: () => void;
}

interface Section {
  readonly title: string;
  readonly name: string;
  readonly component: Component<SectionProps>;
  readonly readyName?: keyof ReadyCounts;
  readonly rules?: WindowRules;
}

const ACHIEVEMENTS: Section = {
  title: 'Achievements',
  name: 'achievements',
  component: AchievementSection,
  rules: { size: [389, 'auto'], margins: [33, 0, 3] },
};
const SECTIONS: readonly Section[] = [
  ACHIEVEMENTS,
  { title: 'Quests', name: 'quests', component: QuestSection, rules: { size: [512, 'auto'] } },
  {
    title: 'Daily tasks',
    name: 'daily-tasks',
    component: DailyTaskSection,
    readyName: 'dailyTasks',
    rules: { size: [428, 'auto'] },
  },
  { title: 'Reward tracks', name: 'reward-tracks', component: TrackSection, readyName: 'rewardTracks' },
  { title: 'Talents', name: 'talents', component: TalentSection, rules: { size: [1000, 'auto'] } },
  { title: 'Badge ranking', name: 'badge-ranking', component: RankingSection, rules: { size: [412, 650] } },
];

const PROGRESS_RULES: WindowRules = { place: ['center', 20] };

export const ProgressPanel = (props: ProgressPanelProps) => {
  loadPanelArt('progress', 'progress-menu');
  const [openSection, setOpenSection] = createSignal<Section>(
    (previous) => SECTIONS.find(({ name }) => name === props.wantedSection) ?? previous ?? ACHIEVEMENTS,
  );
  const OpenSection = dynamic(() => openSection().component);
  const readyCounts = followSource(props.controls.progress, countReady);
  const hasCalendar = followSource(props.controls.progress, ({ calendar }) => calendar !== undefined);
  return (
    <Panel
      title="Progress"
      frame={openSection().name === 'reward-tracks' ? 'track-blue' : undefined}
      rules={{ ...PROGRESS_RULES, ...openSection().rules }}
      onClose={props.onClose}
    >
      <div class={styles['progress']}>
        <nav class={styles['sections']} aria-label="Sections">
          <ScrollRow>
            <For each={SECTIONS}>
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
            <Show when={hasCalendar()}>
              <IconChoice icon={<ArtIcon name="calendar" title="" />} title="Calendar" onPress={props.onOpenCalendar}>
                <CountBadge count={readyCounts().calendar} label="ready to claim" />
              </IconChoice>
            </Show>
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
