import type { Quest } from '@volt/world';
import { createMemo, createSignal, lazy, Show } from 'solid-js';
import { createTimedHold } from '../create-timed-hold.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { LinkControls } from '../link-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { findLaterImagePaths, findQuestImagePath } from './find-quest-image-path.ts';
import { QuestTracker } from './quest-tracker.tsx';

const QuestDetails = lazy(() => import('./quest-details.tsx'), { export: 'QuestDetails' });

interface QuestCardProps {
  readonly controls: HotelControls;
  readonly links: LinkControls;
}

const NO_QUEST = 0;
const LEAVE_MILLISECONDS = 184;

export const QuestCard = (props: QuestCardProps) => {
  const { locateImage } = props.controls;
  const { loadQuestDescriber, progress } = props.controls.progress;
  const { isHeld: isLeaving, shown: active } = createTimedHold(
    followSource(progress, ({ activeQuest }) => activeQuest),
    (shown, latest) =>
      shown && !(latest ?? progress.finishedQuest) ? { ...shown, id: NO_QUEST, progress: 0 } : undefined,
    () => LEAVE_MILLISECONDS,
  );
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
            isLeaving={isLeaving()}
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
