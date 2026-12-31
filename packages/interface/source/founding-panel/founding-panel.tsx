import { createMemo, Loading } from 'solid-js';
import { GROUP_WINDOW_RULES, GroupFormHeading } from '../group-form/group-form-heading.tsx';
import { GroupForm } from '../group-form/group-form.tsx';
import styles from '../group-form/group-window.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { createFoundingDraft } from './create-founding-draft.ts';
import { FoundingCommands } from './founding-commands.tsx';
import type { FoundingPanelProps } from './founding-panel-props.ts';
import { findStep } from './founding-steps.ts';
import { FoundingSummary } from './founding-summary.tsx';
import { GroupRoomField } from './group-room-field.tsx';
import { StepList } from './step-list.tsx';

export const FoundingPanel = (props: FoundingPanelProps) => {
  loadPanelArt('groups', 'alert');
  const { locateImage } = props.controls;
  const word = useWindowTexts();
  const badgeKit = createMemo(() => props.controls.loadBadgeKit());
  const { change, changeStep, draft, stepIndex } = createFoundingDraft(props);
  const page = () => findStep(stepIndex());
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
        <FoundingCommands draft={draft()} stepIndex={stepIndex()} word={word} onChangeStep={changeStep} {...props} />
      </div>
    </Panel>
  );
};
