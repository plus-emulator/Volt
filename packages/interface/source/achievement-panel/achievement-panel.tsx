import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import { viewNewThings } from '../view-new-things.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { CategoryAchievements } from './category-achievements.tsx';
import { CategoryGrid } from './category-grid.tsx';
import { createMissingPictures } from './category-picture.tsx';
import { type CategoryGroup, groupByCategory } from './group-by-category.ts';
import type { ProgressPanelProps } from '../progress-window/progress-panel-props.ts';
import { ProgressWindow } from '../progress-window/progress-window.tsx';

const ACHIEVEMENT_RULES: WindowRules = { size: [389, 'auto'], place: ['center', 20], margins: [33, 0, 3] };

export const AchievementPanel = (props: ProgressPanelProps) => {
  const { newThings } = props.controls;
  const { commands, loadDescriber, progress } = props.controls.progress;
  const achievements = followSource(progress, (source) => source.achievements);
  const score = followSource(progress, (source) => source.achievementScore);
  const { markSeen, newIds } = viewNewThings(newThings, 'achievement');
  const [chosenCategory, setChosenCategory] = createSignal(() => props.section);
  const missingPictures = createMissingPictures();
  const describer = createMemo(() => loadDescriber());
  const categories = createMemo(() => groupByCategory([...(achievements()?.values() ?? [])]));
  const text = useWindowTexts();
  const chosen = createMemo(() => categories().find(({ category }) => category === chosenCategory()));
  const leave = (group: CategoryGroup): void => {
    markSeen(group.achievements.map(({ id }) => id));
    setChosenCategory(undefined);
  };
  onSettled(commands.requestAchievements);
  return (
    <ProgressWindow title={text('inventory.achievements')} rules={ACHIEVEMENT_RULES} onClose={props.onClose}>
      <Show when={achievements()} fallback={<p>Loading your achievements…</p>}>
        <Show
          when={chosen()}
          fallback={
            <CategoryGrid
              categories={categories()}
              score={score()}
              newIds={newIds()}
              describe={describer()}
              missingPictures={missingPictures}
              controls={props.controls}
              onChoose={setChosenCategory}
            />
          }
        >
          {(group) => (
            <CategoryAchievements
              title={describer()(`quests.${group().category}`).title}
              group={group()}
              newIds={newIds()}
              missingPictures={missingPictures}
              controls={props.controls}
              onBack={() => leave(group())}
            />
          )}
        </Show>
      </Show>
    </ProgressWindow>
  );
};
