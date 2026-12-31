import { Portal } from '@solidjs/web';
import type { TalentTask, TalentTrackName } from '@volt/world';
import type { LinkControls } from '../link-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { GoalTask } from './goal-task.tsx';
import styles from './talent-goal.module.css';

interface TalentGoalProps {
  readonly trackName: TalentTrackName;
  readonly task: TalentTask;
  readonly controls: ProgressControls;
  readonly links: LinkControls;
  readonly onLeave: () => void;
  readonly onClose: () => void;
}

const GOAL_RULES: WindowRules = { size: [378, 'auto'], place: 'center', margins: [40, 11, 10] };
const NAVIGATOR_LINK = 'navigator/show';
const TASK_LINKS: ReadonlyMap<string, string> = new Map([
  ['ACH_AvatarLooks1', 'avatareditor/open'],
  ['ACH_HabboWayGraduate1', 'help/habboway'],
  ['ACH_RoomEntry1', NAVIGATOR_LINK],
  ['ACH_RoomEntry2', NAVIGATOR_LINK],
  ['ACH_SafetyQuizGraduate1', 'help/safetybooklet'],
]);

export const TalentGoal = (props: TalentGoalProps) => {
  const text = useWindowTexts();
  const accept = (): void => {
    const link = TASK_LINKS.get(props.task.badgeCode);
    props.onClose();
    if (link === undefined) return;
    props.onLeave();
    props.links.follow(link);
  };
  return (
    <Portal>
      <Panel
        title={text('talent.track.task.progress.dialog.title')}
        frame="illumina"
        isModal
        rules={GOAL_RULES}
        onClose={props.onClose}
      >
        <div class={styles['goal']}>
          <GoalTask trackName={props.trackName} badgeCode={props.task.badgeCode} controls={props.controls} />
          <span
            class={styles['bar']}
            style={{ '--done': props.task.goal > 0 ? Math.min(1, props.task.progress / props.task.goal) : 0 }}
          />
          <strong class={styles['progress']}>
            {`${text('talent.track.task.progress.dialog.progress')} ${props.task.progress}/${props.task.goal}`}
          </strong>
          <div class={styles['commands']}>
            <LookButton look="etched" onPress={accept}>
              {text('talent.track.task.progress.dialog.thanks')}
            </LookButton>
          </div>
        </div>
      </Panel>
    </Portal>
  );
};
