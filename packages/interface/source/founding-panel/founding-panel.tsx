import type { FoundingOptions, NewGroup } from '@volt/world';
import { createMemo, createSignal, Loading, untrack } from 'solid-js';
import { GROUP_WINDOW_RULES, GroupFormHeading } from '../group-form/group-form-heading.tsx';
import { GroupForm } from '../group-form/group-form.tsx';
import styles from '../group-form/group-window.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { FoundingCommands } from './founding-commands.tsx';
import type { FoundingPanelProps } from './founding-panel-props.ts';
import { findStep } from './founding-steps.ts';
import { FoundingSummary } from './founding-summary.tsx';
import { GroupRoomField } from './group-room-field.tsx';
import { StepList } from './step-list.tsx';

const FIRST_COLOR_ID = 1;

const startDraft = (options: FoundingOptions): NewGroup => ({
  name: '',
  description: '',
  roomId: 0,
  badgePieces: options.badgePieces,
  firstColorId: FIRST_COLOR_ID,
  secondColorId: FIRST_COLOR_ID,
});

export const FoundingPanel = (props: FoundingPanelProps) => {
  loadPanelArt('groups', 'alert');
  const { locateImage } = props.controls;
  const word = useWindowTexts();
  const badgeKit = createMemo(() => props.controls.loadBadgeKit());
  const [stepIndex, setStepIndex] = createSignal(0);
  const page = () => findStep(stepIndex());
  const [draft, setDraft] = createSignal<NewGroup>(untrack(() => startDraft(props.options)));
  const change = (part: Partial<NewGroup>): void => {
    setDraft((previous) => ({ ...previous, ...part }));
  };
  return (
    <Panel title={word('group.window.title')} rules={GROUP_WINDOW_RULES} onClose={props.controls.groups.stopFounding}>
      <div class={styles['window']}>
        <GroupFormHeading page={page()} isEditing={false} word={word} locateImage={locateImage}>
          <StepList chosenIndex={stepIndex()} word={word} locateImage={locateImage} />
        </GroupFormHeading>
        <Loading>
          <GroupForm
            draft={draft()}
            page={page()}
            controls={props.controls}
            word={word}
            identityExtra={
              <GroupRoomField
                rooms={props.options.rooms}
                chosenId={draft().roomId}
                word={word}
                onChoose={(roomId) => change({ roomId })}
                onCreateRoom={() => props.links.follow('navigator/create')}
              />
            }
            onChange={change}
          >
            <FoundingSummary
              badgeKit={badgeKit()}
              draft={draft()}
              word={word}
              player={props.player}
              links={props.links}
            />
          </GroupForm>
        </Loading>
        <FoundingCommands draft={draft()} stepIndex={stepIndex()} word={word} onChangeStep={setStepIndex} {...props} />
      </div>
    </Panel>
  );
};
