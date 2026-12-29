import type { NewGroup } from '@volt/world';
import { createSignal, Loading, untrack } from 'solid-js';
import { GroupFormHeading } from '../group-form/group-form-heading.tsx';
import { GroupForm } from '../group-form/group-form.tsx';
import { Panel } from '../panel/panel.tsx';
import { FoundingCommands } from './founding-commands.tsx';
import type { FoundingPanelProps } from './founding-panel-props.ts';
import styles from './founding-panel.module.css';
import { findStep } from './founding-steps.ts';
import { GroupRoomField } from './group-room-field.tsx';
import { StepList } from './step-list.tsx';

const FIRST_COLOR_ID = 1;

export const FoundingPanel = (props: FoundingPanelProps) => {
  const [stepIndex, setStepIndex] = createSignal(0);
  const [draft, setDraft] = createSignal<NewGroup>({
    name: '',
    description: '',
    roomId: 0,
    badgePieces: untrack(() => props.options.badgePieces),
    firstColorId: FIRST_COLOR_ID,
    secondColorId: FIRST_COLOR_ID,
  });
  const step = () => findStep(stepIndex());
  const change = (part: Partial<NewGroup>): void => {
    setDraft((previous) => ({ ...previous, ...part }));
  };
  const roomField = () => (
    <GroupRoomField rooms={props.options.rooms} chosenId={draft().roomId} onChoose={(roomId) => change({ roomId })} />
  );
  return (
    <Panel title="Create Your Group" onClose={props.controls.groups.stopFounding}>
      <div class={styles['founding']}>
        <GroupFormHeading title={step().title} text={step().text}>
          <StepList chosenIndex={stepIndex()} />
        </GroupFormHeading>
        <Loading>
          <GroupForm
            draft={draft()}
            page={step().page}
            controls={props.controls}
            roomField={roomField()}
            onChange={change}
          >
            <strong class={styles['name']}>{draft().name}</strong>
            <p class={styles['hint']}>
              Your Group is now set up and ready to go. When you have purchased your Group, you can start inviting users
              and giving rights to members.
            </p>
          </GroupForm>
        </Loading>
        <FoundingCommands draft={draft()} stepIndex={stepIndex()} onChangeStep={setStepIndex} {...props} />
      </div>
    </Panel>
  );
};
