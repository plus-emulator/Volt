import { type Achievement, countReachedLevels } from '@volt/world';
import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { AchievementCategory } from '../achievement-category/achievement-category.tsx';
import type { ProgressDescriber } from '../progress-controls.ts';
import { followSource } from '../follow-source.ts';
import { AchievementBar } from '../achievement-bar/achievement-bar.tsx';
import { CategoryAchievements } from './category-achievements.tsx';
import styles from './progress-panel.module.css';
import type { SectionProps } from './section-props.ts';
import { SectionWindow } from './section-window.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';

const ARCHIVED = 2;
const CONTROLLED_BY_WIRED = 4;
const WIRED_GAMES = 'wired_games';

const findShownCategory = ({ category, state }: Achievement): string | undefined => {
  if (state === ARCHIVED) return 'archive';
  return state === CONTROLLED_BY_WIRED && category !== WIRED_GAMES ? undefined : category;
};

const countReached = (achievements: readonly Achievement[]): number =>
  achievements.reduce((count, achievement) => count + countReachedLevels(achievement), 0);

const countLevels = (achievements: readonly Achievement[]): number =>
  achievements.reduce((count, achievement) => count + achievement.levelCount, 0);

const ACHIEVEMENT_RULES: WindowRules = { size: [389, 'auto'], place: ['center', 20], margins: [33, 0, 3] };

const LAST_CATEGORIES = ['misc', 'archive'];

const groupByCategory = (achievements: readonly Achievement[]): [string, Achievement[]][] => {
  const groups = Map.groupBy(achievements, (achievement) => findShownCategory(achievement) ?? '');
  const ordered = [...groups.keys()].filter((category) => category && !LAST_CATEGORIES.includes(category));
  return [...ordered, ...LAST_CATEGORIES.filter((category) => groups.has(category))].map((category) => [
    category,
    groups.get(category) ?? [],
  ]);
};

interface CategoryGridProps {
  readonly grouped: readonly [string, Achievement[]][];
  readonly score: number;
  readonly describe: ProgressDescriber;
  readonly controls: SectionProps['controls'];
  readonly onChoose: (category: string) => void;
}

const CategoryGrid = (props: CategoryGridProps) => {
  const listed = createMemo(() => props.grouped.flatMap(([, entries]) => entries));
  const text = useWindowTexts();
  return (
    <>
      <div class={styles['categories']}>
        <For each={props.grouped.filter(([category]) => category !== WIRED_GAMES)}>
          {([category, entries]) => (
            <AchievementCategory
              title={props.describe(`quests.${category}`).title}
              pictureUrl={props.controls.badges.locateBadge(entries[0]?.badgeCode ?? '')}
              reachedCount={countReached(entries)}
              levelCount={countLevels(entries)}
              onPress={() => props.onChoose(category)}
            />
          )}
        </For>
      </div>
      <span class={styles['total']}>
        <AchievementBar
          text={text('achievements.categories.totalprogress', {
            progress: countReached(listed()),
            limit: countLevels(listed()),
          })}
          progress={countReached(listed())}
          goal={countLevels(listed())}
        />
      </span>
      <p class={styles['score']}>{text('achievements.categories.score', { score: props.score.toLocaleString() })}</p>
    </>
  );
};

export const AchievementSection = (props: SectionProps) => {
  const { commands, loadDescriber, progress } = props.controls;
  const achievements = followSource(progress, (source) => source.achievements);
  const score = followSource(progress, (source) => source.achievementScore);
  const [chosenCategory, setChosenCategory] = createSignal<string>();
  const describer = createMemo(() => loadDescriber());
  const grouped = createMemo(() => groupByCategory([...(achievements()?.values() ?? [])]));
  const text = useWindowTexts();
  const chosenEntries = () => grouped().find(([category]) => category === chosenCategory())?.[1] ?? [];
  onSettled(commands.requestAchievements);
  return (
    <SectionWindow title={text('inventory.achievements')} rules={ACHIEVEMENT_RULES} onClose={props.onClose}>
      <Show when={achievements()} fallback={<p>Loading your achievements…</p>}>
        <div class={styles['achievements']}>
          <Show
            when={chosenCategory()}
            fallback={
              <CategoryGrid
                grouped={grouped()}
                score={score()}
                describe={describer()}
                controls={props.controls}
                onChoose={setChosenCategory}
              />
            }
          >
            {(category) => (
              <CategoryAchievements
                title={describer()(`quests.${category()}`).title}
                achievements={chosenEntries()}
                reachedCount={countReached(chosenEntries())}
                levelCount={countLevels(chosenEntries())}
                controls={props.controls}
                onBack={() => setChosenCategory()}
              />
            )}
          </Show>
        </div>
      </Show>
    </SectionWindow>
  );
};
