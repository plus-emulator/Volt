import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { createOpenParts } from './create-open-parts.ts';
import { FoundedWindow } from './founded-window.tsx';
import { FriendInviter } from './friend-inviter.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-panel.module.css';
import { GroupOverview } from './group-overview.tsx';
import { GroupSummary } from './group-summary.tsx';
import { ManageWindow } from './manage-window.tsx';
import { MemberBrowser } from './member-browser.tsx';

const SUMMARY_RULES: WindowRules = { size: [430, 'auto'], place: 'center', margins: [33, 1, 1] };

export const GroupPanel = (props: GroupPanelProps) => {
  loadPanelArt('groups', 'group-page', 'people', 'alert');
  const isFounded = followSource(props.controls.openGroup, (openGroup) => openGroup.isFounded);
  const { closePart, isOpen, openMembers, openPart } = createOpenParts(props);
  const readText = useWindowTexts();
  return (
    <>
      <Show when={isOpen('summary')}>
        <Panel title={readText('group.window.title')} rules={SUMMARY_RULES} onClose={() => closePart('summary')}>
          <div class={styles['group']}>
            <GroupSummary
              {...props}
              onOpenManagement={() => openPart('management')}
              onOpenInvitation={() => openPart('invitation')}
            >
              <GroupOverview {...props} onOpenMembers={openMembers} />
            </GroupSummary>
          </div>
        </Panel>
      </Show>
      <Show when={isFounded()}>
        <FoundedWindow controls={props.controls} />
      </Show>
      <Show when={isOpen('management') && props.details.role === 'owner'}>
        <ManageWindow
          {...props}
          onOpenMembers={() => openMembers('everyone')}
          onClose={() => closePart('management')}
        />
      </Show>
      <Show when={isOpen('members')}>
        <MemberBrowser {...props} onClose={() => closePart('members')} />
      </Show>
      <Show when={isOpen('invitation') && props.details.canInvite}>
        <FriendInviter {...props} onClose={() => closePart('invitation')} />
      </Show>
    </>
  );
};
