import { type Achievement, findReachedBadge, type NewThingId } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { MissingPictures } from '../achievement-category/category-picture.tsx';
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

export const CategoryAchievements = (props: CategoryAchievementsProps) => {
  const [chosenId, setChosenId] = createSignal<number>();
  const describeBadge = createMemo(() => props.controls.badges.loadAchievementDescriber());
  const listed = () => props.group.achievements;
  const chosen = () => listed().find(({ id }) => id === chosenId()) ?? listed()[0];
  const describe = (achievement: Achievement) => describeBadge()(findReachedBadge(achievement));
  return (
    <>
      <CategoryHeader
        title={props.title}
        group={props.group}
        missingPictures={props.missingPictures}
        controls={props.controls}
        onBack={props.onBack}
      />
      <AchievementGrid
        achievements={listed()}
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
