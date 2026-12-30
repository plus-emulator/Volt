import { Portal } from '@solidjs/web';
import type { Quest } from '@volt/world';
import { createMemo, createSignal, onCleanup, Show } from 'solid-js';
import type { LinkControls } from '../link-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { QuestCompletedBand } from './quest-completed-band.tsx';
import { QuestCompletedCommands } from './quest-completed-commands.tsx';
import styles from './quest-completed-dialog.module.css';

interface QuestCompletedDialogProps {
  readonly quest: Quest;
  readonly controls: ProgressControls;
  readonly links: LinkControls;
}

const SHOW_DELAY = 2000;
const DIALOG_RULES: WindowRules = { size: [426, 'auto'], place: 'center', margins: [33, 0, 3], dragArea: 'title' };

export const QuestCompletedDialog = (props: QuestCompletedDialogProps) => {
  const text = useWindowTexts();
  const describer = createMemo(() => props.controls.loadQuestDescriber());
  const [isShown, setIsShown] = createSignal(false);
  const timer = setTimeout(() => setIsShown(true), SHOW_DELAY);
  onCleanup(() => clearTimeout(timer));
  const isCampaignFinished = () => props.quest.finishedCount >= props.quest.questCount;
  const kind = () => (isCampaignFinished() ? 'campaign' : 'quest');
  return (
    <Show when={isShown()}>
      <Portal>
        <Panel
          title={text(`quests.completed.${kind()}.title`, {
            category: describer()(`quests.${props.quest.category}`).title,
          })}
          frame="light"
          rules={DIALOG_RULES}
          onClose={props.controls.progress.dismissFinishedQuest}
        >
          <div class={styles['dialog']}>
            <QuestCompletedBand
              quest={props.quest}
              isCampaignFinished={isCampaignFinished()}
              completion={describer()(`quests.${props.quest.category}.${props.quest.name}`).completion}
              locateImage={props.controls.locateImage}
            />
            <QuestCompletedCommands
              quest={props.quest}
              isCampaignFinished={isCampaignFinished()}
              controls={props.controls}
              links={props.links}
            />
          </div>
        </Panel>
      </Portal>
    </Show>
  );
};
