import type { GroupManagement } from '@volt/world';
import { createMemo } from 'solid-js';
import { GroupFormHeading } from '../group-form/group-form-heading.tsx';
import { GROUP_FORM_PAGES, type GroupFormPage } from '../group-form/group-form-page.ts';
import { GroupForm } from '../group-form/group-form.tsx';
import { DraftBadgeBox } from '../group-form/group-look-boxes.tsx';
import { EDITING_STEPS } from '../group-form/group-steps.ts';
import identityStyles from '../group-form/identity-step.module.css';
import windowStyles from '../group-form/group-window.module.css';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { GroupRules } from './group-rules.tsx';

interface ManagedGroupFormProps {
  readonly controls: Pick<HotelControls, 'groups' | 'locateImage'>;
  readonly memberCount: number;
  readonly draft: GroupManagement;
  readonly saved: GroupManagement;
  readonly page: GroupFormPage;
  readonly onChoosePage: (page: GroupFormPage) => void;
  readonly onOpenMembers: () => void;
  readonly onChange: (part: Partial<GroupManagement>) => void;
}

export const ManagedGroupForm = (props: ManagedGroupFormProps) => {
  const readText = useWindowTexts();
  const tabs = createMemo(() =>
    GROUP_FORM_PAGES.map((value) => ({ value, title: readText(`group.edit.tab.${EDITING_STEPS[value]}`) })),
  );
  return (
    <>
      <GroupFormHeading page={props.page} isEditing locateImage={props.controls.locateImage}>
        <div class={windowStyles['tabs']}>
          <TabBar look="low" tabs={tabs()} chosen={props.page} onChoose={props.onChoosePage} />
        </div>
      </GroupFormHeading>
      <GroupForm
        draft={props.draft}
        saved={props.saved}
        page={props.page}
        controls={props.controls.groups}
        identityExtra={(badgeKit) => (
          <>
            <span class={identityStyles['badgeBox']}>
              <DraftBadgeBox badgeKit={badgeKit()} draft={props.draft} />
            </span>
            <span class={identityStyles['members']}>
              <LinkButton onPress={props.onOpenMembers}>
                {readText('group.membercount', {
                  totalMembers: String(props.memberCount),
                })}
              </LinkButton>
            </span>
          </>
        )}
        onChange={props.onChange}
      >
        {() => <GroupRules rules={props.draft} locateImage={props.controls.locateImage} onChange={props.onChange} />}
      </GroupForm>
    </>
  );
};
