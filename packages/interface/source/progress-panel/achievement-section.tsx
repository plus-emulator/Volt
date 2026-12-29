import { type Achievement, countReachedLevels } from '@volt/world';
import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { SelectField } from '../select-field/select-field.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { AchievementRow } from './achievement-row.tsx';
import styles from './progress-panel.module.css';
import type { SectionProps } from './section-props.ts';

const EVERY_CATEGORY = '';
const ROW_HEIGHT = 100;

const countLevels = (achievements: readonly Achievement[]): string => {
  const reachedCount = achievements.reduce((count, achievement) => count + countReachedLevels(achievement), 0);
  const levelCount = achievements.reduce((count, achievement) => count + achievement.levelCount, 0);
  return `${reachedCount} of ${levelCount}`;
};

export const AchievementSection = (props: SectionProps) => {
  const { commands, loadDescriber, progress } = props.controls;
  const achievements = followSource(progress, (source) => source.achievements);
  const score = followSource(progress, (source) => source.achievementScore);
  const [chosenCategory, setChosenCategory] = createSignal(EVERY_CATEGORY);
  const describer = createMemo(() => loadDescriber());
  const listed = createMemo(() => [...(achievements()?.values() ?? [])]);
  const shown = () =>
    listed().filter(({ category }) => chosenCategory() === EVERY_CATEGORY || category === chosenCategory());
  const categories = () => [
    { value: EVERY_CATEGORY, title: `Everything (${countLevels(listed())})` },
    ...Array.from(
      Map.groupBy(listed(), ({ category }) => category),
      ([category, grouped]) => ({
        value: category,
        title: `${describer()(`quests.${category}`).title} (${countLevels(grouped)})`,
      }),
    ),
  ];
  onSettled(commands.requestAchievements);
  return (
    <Show when={achievements()} fallback={<p>Loading your achievements…</p>}>
      <p>
        Your achievement score: <b>{score().toLocaleString()}</b>
      </p>
      <SelectField
        title="Levels reached"
        options={categories()}
        value={chosenCategory()}
        onChange={setChosenCategory}
      />
      <div class={styles['list']}>
        <VirtualGrid entries={shown()} cellHeight={ROW_HEIGHT}>
          {(achievement) => <AchievementRow achievement={achievement()} controls={props.controls} />}
        </VirtualGrid>
      </div>
    </Show>
  );
};
