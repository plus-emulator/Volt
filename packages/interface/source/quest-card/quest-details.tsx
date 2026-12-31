import { Portal } from '@solidjs/web';
import type { Quest } from '@volt/world';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { ProgressControls, ProgressDescriber } from '../progress-controls.ts';
import { QuestEntry } from '../quest-entry/quest-entry.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface QuestDetailsProps {
  readonly quest: Quest;
  readonly describe: ProgressDescriber;
  readonly controls: ProgressControls;
  readonly onClose: () => void;
}

const DETAILS_RULES: WindowRules = { size: [493, 'auto'], place: 'center', margins: [44, 10, 4] };

export const QuestDetails = (props: QuestDetailsProps) => {
  const text = useWindowTexts();
  loadPanelArt('progress');
  return (
    <Portal>
      <Panel title={text('quests.details.caption')} rules={DETAILS_RULES} onClose={props.onClose}>
        <QuestEntry
          categoryName={props.quest.category}
          quest={props.quest}
          describe={props.describe}
          controls={props.controls}
          isDetailed
        />
      </Panel>
    </Portal>
  );
};
