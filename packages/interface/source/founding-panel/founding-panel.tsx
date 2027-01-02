import { Loading } from 'solid-js';
import { GROUP_WINDOW_RULES, GroupFormHeading } from '../group-form/group-form-heading.tsx';
import { findGroupFormPage } from '../group-form/group-form-page.ts';
import { GroupForm } from '../group-form/group-form.tsx';
import styles from '../group-form/group-window.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { createFoundingDraft } from './create-founding-draft.ts';
import { FoundingCommands } from './founding-commands.tsx';
import type { FoundingPanelProps } from './founding-panel-props.ts';
import { FoundingSummary } from './founding-summary.tsx';
import { GroupRoomField } from './group-room-field.tsx';
import { StepList } from './step-list.tsx';

export const FoundingPanel = (props: FoundingPanelProps) => {
  loadPanelArt('groups', 'alert');
  const { locateImage } = props.controls;
  const readText = useWindowTexts();
  const { change, changeStep, draft, stepIndex } = createFoundingDraft(props);
  const page = () => findGroupFormPage(stepIndex());
  return (
    <Panel
      title={readText('group.window.title')}
      rules={GROUP_WINDOW_RULES}
      onClose={props.controls.groups.windows.closeFounding}
    >
      <div class={styles['window']}>
        <GroupFormHeading page={page()} isEditing={false} locateImage={locateImage}>
          <StepList chosenIndex={stepIndex()} locateImage={locateImage} />
        </GroupFormHeading>
        <Loading>
          <GroupForm
            draft={draft()}
            page={page()}
            controls={props.controls.groups}
            identityExtra={() => (
              <GroupRoomField
                rooms={props.options.rooms}
                chosenId={draft().roomId}
                onChoose={(roomId) => change({ roomId })}
                onCreateRoom={() => props.controls.links.follow('navigator/create')}
              />
            )}
            onChange={change}
          >
            {(badgeKit) => (
              <FoundingSummary
                badgeKit={badgeKit()}
                draft={draft()}
                player={props.controls.player}
                links={props.controls.links}
              />
            )}
          </GroupForm>
        </Loading>
        <FoundingCommands draft={draft()} stepIndex={stepIndex()} onChangeStep={changeStep} {...props} />
      </div>
    </Panel>
  );
};
