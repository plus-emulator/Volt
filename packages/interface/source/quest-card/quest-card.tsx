import type { Quest } from '@volt/world';
import { createMemo, createSignal, lazy, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { LinkControls } from '../link-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { findLaterImagePaths, findQuestImagePath } from './find-quest-image-path.ts';
import { QuestTracker } from './quest-tracker.tsx';

const QuestDetails = lazy(() => import('./quest-details.tsx'), { export: 'QuestDetails' });

interface QuestCardProps {
  readonly controls: ProgressControls;
  readonly links: LinkControls;
}

export const QuestCard = (props: QuestCardProps) => {
  const { loadQuestDescriber, locateImage, progress } = props.controls;
  const active = followSource(progress, ({ activeQuest }) => activeQuest);
  const [detailedId, setDetailedId] = createSignal<number | undefined>((previous) =>
    previous === active()?.id ? previous : undefined,
  );
  const describer = createMemo(() => loadQuestDescriber());
  const describeQuest = ({ category, name }: Quest) => describer()(`quests.${category}.${name}`);
  const closeDetails = (): void => {
    setDetailedId(undefined);
  };
  return (
    <Show when={active()}>
      {(quest) => (
        <>
          <QuestTracker
            quest={quest()}
            describe={describeQuest(quest())}
            pictureUrl={locateImage(findQuestImagePath(quest()))}
            laterPictureUrls={findLaterImagePaths(quest()).map(locateImage)}
            onDetails={() => setDetailedId((shownId) => (shownId === quest().id ? undefined : quest().id))}
          />
          <LoadedPanel when={detailedId() === quest().id}>
            <QuestDetails
              quest={quest()}
              describe={describer()}
              controls={props.controls}
              links={props.links}
              onClose={closeDetails}
            />
          </LoadedPanel>
        </>
      )}
    </Show>
  );
};
