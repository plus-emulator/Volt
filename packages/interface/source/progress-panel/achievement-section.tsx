import { type Achievement, countReachedLevels, findShownCategory, WIRED_GAMES } from '@volt/world';
import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { AchievementCategory } from '../achievement-category/achievement-category.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { AchievementRow } from './achievement-row.tsx';
import styles from './progress-panel.module.css';
import type { SectionProps } from './section-props.ts';

const ROW_HEIGHT = 100;

const countReached = (achievements: readonly Achievement[]): number =>
  achievements.reduce((count, achievement) => count + countReachedLevels(achievement), 0);

const countLevels = (achievements: readonly Achievement[]): number =>
  achievements.reduce((count, achievement) => count + achievement.levelCount, 0);

const LAST_CATEGORIES = ['misc', 'archive'];

const groupByCategory = (achievements: readonly Achievement[]): [string, Achievement[]][] => {
  const groups = Map.groupBy(achievements, (achievement) => findShownCategory(achievement) ?? '');
  const ordered = [...groups.keys()].filter((category) => category && !LAST_CATEGORIES.includes(category));
  return [...ordered, ...LAST_CATEGORIES.filter((category) => groups.has(category))].map((category) => [
    category,
    groups.get(category) ?? [],
  ]);
};

interface CategoryAchievementsProps {
  readonly title: string;
  readonly achievements: readonly Achievement[];
  readonly controls: SectionProps['controls'];
  readonly onBack: () => void;
}

const CategoryAchievements = (props: CategoryAchievementsProps) => (
  <>
    <header class={styles['category']}>
      <PushButton label="Back to the categories" onPress={() => props.onBack()}>
        ‹
      </PushButton>
      <strong>{props.title}</strong>
    </header>
    <div class={styles['list']}>
      <VirtualGrid entries={props.achievements} cellHeight={ROW_HEIGHT}>
        {(achievement) => <AchievementRow achievement={achievement()} controls={props.controls} />}
      </VirtualGrid>
    </div>
  </>
);

export const AchievementSection = (props: SectionProps) => {
  const { commands, loadDescriber, progress } = props.controls;
  const achievements = followSource(progress, (source) => source.achievements);
  const score = followSource(progress, (source) => source.achievementScore);
  const [chosenCategory, setChosenCategory] = createSignal<string>();
  const describer = createMemo(() => loadDescriber());
  const grouped = createMemo(() => groupByCategory([...(achievements()?.values() ?? [])]));
  const listed = createMemo(() => grouped().flatMap(([, entries]) => entries));
  const categories = createMemo(() => grouped().filter(([category]) => category !== WIRED_GAMES));
  const describeCategory = (category: string) => describer()(`quests.${category}`).title;
  onSettled(commands.requestAchievements);
  return (
    <Show when={achievements()} fallback={<p>Loading your achievements…</p>}>
      <Show
        when={chosenCategory()}
        fallback={
          <>
            <div class={styles['categories']}>
              <For each={categories()}>
                {([category, entries]) => (
                  <AchievementCategory
                    title={describeCategory(category)}
                    pictureUrl={props.controls.badges.locateBadge(entries[0]?.badgeCode ?? '')}
                    reachedCount={countReached(entries)}
                    levelCount={countLevels(entries)}
                    onPress={() => setChosenCategory(category)}
                  />
                )}
              </For>
            </div>
            <p class={styles['total']}>
              Total achievements: {countReached(listed())}/{countLevels(listed())}
            </p>
          </>
        }
      >
        {(category) => (
          <CategoryAchievements
            title={describeCategory(category())}
            achievements={grouped().find(([shown]) => shown === category())?.[1] ?? []}
            controls={props.controls}
            onBack={() => setChosenCategory()}
          />
        )}
      </Show>
      <p class={styles['score']}>Achievement score: {score().toLocaleString()}</p>
    </Show>
  );
};
