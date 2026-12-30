import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { followGroupWords } from '../group-words/group-words.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { FoundedWindow } from './founded-window.tsx';
import { FriendInviter } from './friend-inviter.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-panel.module.css';
import { GroupSummary } from './group-summary.tsx';
import { ManageWindow } from './manage-window.tsx';
import { MemberBrowser } from './member-browser.tsx';

const SUMMARY_RULES: WindowRules = { size: [430, 'auto'], place: 'center', margins: [33, 1, 1] };

export const GroupPanel = (props: GroupPanelProps) => {
  loadPanelArt('groups', 'group-page', 'people', 'alert');
  const wantedMembers = followSource(props.controls.openGroup, (openGroup) => openGroup.wantedMembers);
  const isFounded = followSource(props.controls.openGroup, (openGroup) => openGroup.isFounded);
  const [isShowingMembers, setIsShowingMembers] = createSignal<boolean>(
    (previous) => wantedMembers() !== undefined || (previous ?? false),
  );
  const [isInviting, setIsInviting] = createSignal(false);
  const [isManaging, setIsManaging] = createSignal(false);
  const word = followGroupWords(props.controls);
  return (
    <>
      <Panel title={word('group.window.title', 'Group')} rules={SUMMARY_RULES} onClose={props.controls.openGroup.close}>
        <div class={styles['group']}>
          <GroupSummary
            onOpenManagement={() => setIsManaging(true)}
            onOpenMembers={() => setIsShowingMembers(true)}
            onOpenInvitation={() => setIsInviting(true)}
            {...props}
          />
        </div>
      </Panel>
      <Show when={isFounded()}>
        <FoundedWindow controls={props.controls} word={word} />
      </Show>
      <Show when={isManaging() && props.details.role === 'owner'}>
        <ManageWindow
          word={word}
          onOpenMembers={() => setIsShowingMembers(true)}
          onClose={() => setIsManaging(false)}
          {...props}
        />
      </Show>
      <Show when={isShowingMembers()}>
        <MemberBrowser word={word} onClose={() => setIsShowingMembers(false)} {...props} />
      </Show>
      <Show when={isInviting() && props.details.canInvite}>
        <FriendInviter word={word} onClose={() => setIsInviting(false)} {...props} />
      </Show>
    </>
  );
};
