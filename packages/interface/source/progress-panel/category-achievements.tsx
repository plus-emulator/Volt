import { type Achievement, findReachedBadge, type NewThingId } from '@volt/world';
import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import type { MissingPictures } from '../achievement-category/category-picture.tsx';
import { createHeldValue } from '../create-held-value.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { AchievementDetails } from './achievement-details.tsx';
import { AchievementGrid } from './achievement-grid.tsx';
import { CategoryHeader } from './category-header.tsx';
import type { CategoryGroup } from './group-by-category.ts';

interface CategoryAchievementsProps {
  readonly title: string;
  readonly group: CategoryGroup;
  readonly newIds: ReadonlySet<NewThingId>;
  readonly missingPictures: MissingPictures;
  readonly controls: ProgressControls;
  readonly onBack: () => void;
}

const FULL_LEVEL_MILLISECONDS = 2000;

const holdFullLevel = (shown: Achievement | undefined, latest: Achievement | undefined): Achievement | undefined =>
  shown && shown.id === latest?.id && latest.level > shown.level ? { ...shown, progress: shown.goal } : undefined;

export const CategoryAchievements = (props: CategoryAchievementsProps) => {
  const [chosenId, setChosenId] = createSignal<number>();
  const describeBadge = createMemo(() => props.controls.badges.loadAchievementDescriber());
  const latest = createMemo(() => {
    const { achievements } = props.group;
    return achievements.find(({ id }) => id === chosenId()) ?? achievements[0];
  });
  const { isHeld, release, shown: chosen } = createHeldValue(latest, holdFullLevel);
  const group = createMemo(() => {
    const shown = chosen();
    if (!(shown && isHeld())) return props.group;
    return { ...props.group, achievements: props.group.achievements.map((one) => (one.id === shown.id ? shown : one)) };
  });
  createEffect(isHeld, (hasFullLevel) => {
    if (!hasFullLevel) return undefined;
    const timer = setTimeout(release, FULL_LEVEL_MILLISECONDS);
    return () => clearTimeout(timer);
  });
  const describe = (achievement: Achievement) => describeBadge()(findReachedBadge(achievement));
  return (
    <>
      <CategoryHeader
        title={props.title}
        group={group()}
        missingPictures={props.missingPictures}
        controls={props.controls}
        onBack={props.onBack}
      />
      <AchievementGrid
        achievements={group().achievements}
        chosen={chosen()}
        newIds={props.newIds}
        badges={props.controls.badges}
        describe={describe}
        onChoose={setChosenId}
      />
      <Show when={chosen()}>
        {(achievement) => (
          <AchievementDetails
            achievement={achievement()}
            description={describe(achievement())}
            controls={props.controls}
          />
        )}
      </Show>
    </>
  );
};
