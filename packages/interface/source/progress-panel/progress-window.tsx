import { dynamic } from '@solidjs/web';
import type { Component } from 'solid-js';
import type { ProgressName } from '../hotel-panels/panel-names.ts';
import { loadPanelArt } from '../panel-art.ts';
import { AchievementSection } from './achievement-section.tsx';
import { BadgeRankingSection } from './badge-ranking-section.tsx';
import { DailyTaskSection } from './daily-task-section.tsx';
import { QuestSection } from './quest-section.tsx';
import type { SectionProps } from './section-props.ts';
import { TalentSection } from './talent-section.tsx';
import { TrackSection } from './track-section.tsx';

const WINDOWS: Readonly<Record<ProgressName, Component<SectionProps>>> = {
  achievements: AchievementSection,
  quests: QuestSection,
  'daily-tasks': DailyTaskSection,
  'reward-tracks': TrackSection,
  talents: TalentSection,
  'badge-ranking': BadgeRankingSection,
};

export const ProgressWindow = (props: SectionProps & { readonly name: ProgressName }) => {
  loadPanelArt('progress');
  const Window = dynamic(() => WINDOWS[props.name]);
  return <Window {...props} />;
};
