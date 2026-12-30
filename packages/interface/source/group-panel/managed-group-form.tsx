import type { GroupManagement } from '@volt/world';
import { createMemo } from 'solid-js';
import { GroupFormHeading } from '../group-form/group-form-heading.tsx';
import type { GroupFormPage } from '../group-form/group-form-page.ts';
import { GroupForm } from '../group-form/group-form.tsx';
import { DraftBadgeBox } from '../group-form/group-look-boxes.tsx';
import { findStepNumber } from '../group-form/group-steps.ts';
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
  readonly page: GroupFormPage;
  readonly onChoosePage: (page: GroupFormPage) => void;
  readonly onOpenMembers: () => void;
  readonly onChange: (part: Partial<GroupManagement>) => void;
}

const TABS: readonly { readonly value: GroupFormPage; readonly step: number }[] = [
  { value: 'identity', step: 1 },
  { value: 'badge', step: 2 },
  { value: 'colors', step: 3 },
  { value: 'final', step: 5 },
];

export const ManagedGroupForm = (props: ManagedGroupFormProps) => {
  const badgeKit = createMemo(() => props.controls.loadBadgeKit());
  const tabs = createMemo(() =>
    TABS.map(({ step, value }) => ({ value, title: props.word(`group.edit.tab.${step}`) })),
  );
  return (
    <>
      <GroupFormHeading
        step={findStepNumber(props.page, true)}
        isEditing
        word={props.word}
        locateImage={props.controls.locateImage}
      >
        <div class={windowStyles['tabs']}>
          <TabBar tabs={tabs()} chosen={props.page} onChoose={props.onChoosePage} />
        </div>
      </GroupFormHeading>
      <GroupForm
        draft={props.draft}
        page={props.page}
        isEditing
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
