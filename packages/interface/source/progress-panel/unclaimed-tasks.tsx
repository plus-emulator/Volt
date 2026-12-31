import { Portal } from '@solidjs/web';
import type { DailyTask } from '@volt/world';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { DailyTaskList } from './daily-task-list.tsx';
import styles from './unclaimed-tasks.module.css';

interface UnclaimedTasksProps {
  readonly tasks: readonly DailyTask[];
  readonly controls: ProgressControls;
  readonly onClose: () => void;
}

const UNCLAIMED_RULES: WindowRules = { size: [452, 426], place: [43, 37], margins: [43, 13, 10] };

export const UnclaimedTasks = (props: UnclaimedTasksProps) => {
  const text = useWindowTexts();
  return (
    <Portal>
      <Panel title={text('dailytasks.unclaimed')} rules={UNCLAIMED_RULES} onClose={props.onClose}>
        <div class={styles['tasks']}>
          <DailyTaskList tasks={props.tasks} controls={props.controls} />
        </div>
      </Panel>
    </Portal>
  );
};
