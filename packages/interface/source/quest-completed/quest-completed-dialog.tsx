import { Portal } from '@solidjs/web';
import type { Quest } from '@volt/world';
import { type Accessor, createMemo, createSignal, onCleanup, Show } from 'solid-js';
import { dismiss } from '../dismissals.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { LinkControls } from '../link-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { FinishedQuestTracker } from './finished-quest-tracker.tsx';
import { QuestCompletedBand } from './quest-completed-band.tsx';
import { QuestCompletedCommands } from './quest-completed-commands.tsx';
import styles from './quest-completed-dialog.module.css';

interface QuestCompletedDialogProps {
  readonly quest: Quest;
  readonly controls: HotelControls;
  readonly links: LinkControls;
}

const TRACKER_MILLISECONDS = 1560;
const DIALOG_MILLISECONDS = 2000;
const DIALOG_RULES: WindowRules = { size: [426, 'auto'], place: 'center', margins: [33, 0, 3], dragArea: 'title' };

const createDelay = (milliseconds: number): Accessor<boolean> => {
  const [isOver, setIsOver] = createSignal(false);
  const timer = setTimeout(() => setIsOver(true), milliseconds);
  onCleanup(() => clearTimeout(timer));
  return isOver;
};

export const QuestCompletedDialog = (props: QuestCompletedDialogProps) => {
  const text = useWindowTexts();
  const describer = createMemo(() => props.controls.progress.loadQuestDescriber());
  const isTrackerGone = createDelay(TRACKER_MILLISECONDS);
  const isShown = createDelay(DIALOG_MILLISECONDS);
  const isCampaignFinished = () => props.quest.finishedCount >= props.quest.questCount;
  const describeQuest = () => describer()(`quests.${props.quest.category}.${props.quest.name}`);
  const startNext = (): void => {
    dismiss(props.quest);
    props.controls.progress.commands.startNextQuest();
  };
  const kind = () => (isCampaignFinished() ? 'campaign' : 'quest');
  return (
    <Show
      when={isShown()}
      fallback={
        <Show when={!isTrackerGone()}>
          <FinishedQuestTracker quest={props.quest} describe={describeQuest()} controls={props.controls} />
        </Show>
      }
    >
      <Portal>
        <Panel
          title={text(`quests.completed.${kind()}.title`, {
            category: describer()(`quests.${props.quest.category}`).title,
          })}
          rules={DIALOG_RULES}
          onClose={startNext}
        >
          <div class={styles['dialog']}>
            <QuestCompletedBand
              quest={props.quest}
              isCampaignFinished={isCampaignFinished()}
              completion={describeQuest().completion}
              locateImage={props.controls.locateImage}
            />
            <QuestCompletedCommands
              quest={props.quest}
              isCampaignFinished={isCampaignFinished()}
              links={props.links}
              onStartNext={startNext}
            />
          </div>
        </Panel>
      </Portal>
    </Show>
  );
};
