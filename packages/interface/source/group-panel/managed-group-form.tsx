import type { GroupManagement } from '@volt/world';
import { createMemo } from 'solid-js';
import { GroupFormHeading } from '../group-form/group-form-heading.tsx';
import type { GroupFormPage } from '../group-form/group-form-page.ts';
import { GroupForm } from '../group-form/group-form.tsx';
import { DraftBadgeBox } from '../group-form/group-look-boxes.tsx';
import { EDITING_STEPS } from '../group-form/group-steps.ts';
import identityStyles from '../group-form/identity-step.module.css';
import windowStyles from '../group-form/group-window.module.css';
import type { TextReader } from '../window-texts.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import { GroupRules } from './group-rules.tsx';

interface ManagedGroupFormProps extends GroupPanelProps {
  readonly word: TextReader;
  readonly draft: GroupManagement;
  readonly saved: GroupManagement;
  readonly page: GroupFormPage;
  readonly onChoosePage: (page: GroupFormPage) => void;
  readonly onOpenMembers: () => void;
  readonly onChange: (part: Partial<GroupManagement>) => void;
}

const TABS: readonly GroupFormPage[] = ['identity', 'badge', 'colors', 'final'];

export const ManagedGroupForm = (props: ManagedGroupFormProps) => {
  const badgeKit = createMemo(() => props.controls.loadBadgeKit());
  const tabs = createMemo(() =>
    TABS.map((value) => ({ value, title: props.word(`group.edit.tab.${EDITING_STEPS[value]}`) })),
  );
  return (
    <>
      <GroupFormHeading page={props.page} isEditing word={props.word} locateImage={props.controls.locateImage}>
        <div class={windowStyles['tabs']}>
          <TabBar look="low" tabs={tabs()} chosen={props.page} onChoose={props.onChoosePage} />
        </div>
      </GroupFormHeading>
      <GroupForm
        draft={props.draft}
        saved={props.saved}
        page={props.page}
        controls={props.controls}
        word={props.word}
        identityExtra={
          <>
            <span class={identityStyles['badgeBox']}>
              <DraftBadgeBox badgeKit={badgeKit()} draft={props.draft} />
            </span>
            <span class={identityStyles['members']}>
              <LinkButton onPress={props.onOpenMembers}>
                {props.word('group.membercount', {
                  totalMembers: String(props.details.memberCount),
                })}
              </LinkButton>
            </span>
          </>
        }
        onChange={props.onChange}
      >
        <GroupRules
          rules={props.draft}
          word={props.word}
          locateImage={props.controls.locateImage}
          onChange={props.onChange}
        />
      </GroupForm>
    </>
  );
};
