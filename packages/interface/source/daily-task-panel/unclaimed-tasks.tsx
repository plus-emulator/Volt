import { Portal } from '@solidjs/web';
import type { DailyTask } from '@volt/world';
import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import scrollStyles from '../steady-scrollbar/steady-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { DailyTaskList } from './daily-task-list.tsx';

interface UnclaimedTasksProps {
  readonly tasks: readonly DailyTask[];
  readonly controls: Pick<HotelControls, 'locateImage' | 'progress'>;
  readonly onClose: () => void;
}

const UNCLAIMED_RULES: WindowRules = { size: [452, 426], place: [43, 37], margins: [43, 13, 10] };

export const UnclaimedTasks = (props: UnclaimedTasksProps) => {
  const text = useWindowTexts();
  return (
    <Portal>
      <Panel title={text('dailytasks.unclaimed')} rules={UNCLAIMED_RULES} onClose={props.onClose}>
        <div class={scrollStyles['steady']}>
          <DailyTaskList tasks={props.tasks} controls={props.controls} />
        </div>
      </Panel>
    </Portal>
  );
};
