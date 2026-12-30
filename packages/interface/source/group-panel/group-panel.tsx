import { createSignal, Loading, Match, Show, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { FriendInviter } from './friend-inviter.tsx';
import { canOpenPage, type GroupPanelPage, PAGE_TITLES } from './group-panel-page.ts';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-panel.module.css';
import { GroupSummary } from './group-summary.tsx';
import { followGroupWords } from './group-words.ts';
import { ManagePage } from './manage-page.tsx';
import { MemberBrowser } from './member-browser.tsx';

export const GroupPanel = (props: GroupPanelProps) => {
  loadPanelArt('groups', 'group-page', 'people');
  const wantedMembers = followSource(props.controls.openGroup, (openGroup) => openGroup.wantedMembers);
  const [chosenPage, setChosenPage] = createSignal<GroupPanelPage>('summary');
  const [isShowingMembers, setIsShowingMembers] = createSignal<boolean>(
    (previous) => wantedMembers() !== undefined || (previous ?? false),
  );
  const word = followGroupWords(props.controls);
  const page = () => (canOpenPage(chosenPage(), props.details) ? chosenPage() : 'summary');
  return (
    <>
      <Panel title={word('group.window.title', 'Group')} onClose={props.controls.openGroup.close}>
        <div class={styles['group']}>
          <Show
            when={page() !== 'summary'}
            fallback={
              <GroupSummary onOpenPage={setChosenPage} onOpenMembers={() => setIsShowingMembers(true)} {...props} />
            }
          >
            <div class={styles['page']}>
              <div class={styles['heading']}>
                <PushButton onPress={() => setChosenPage('summary')}>‹ {props.details.name}</PushButton>
                <strong>{PAGE_TITLES[page()]}</strong>
              </div>
              <Loading>
                <Switch>
                  <Match when={page() === 'invitation'}>
                    <FriendInviter {...props} />
                  </Match>
                  <Match when={page() === 'settings'}>
                    <ManagePage {...props} />
                  </Match>
                </Switch>
              </Loading>
            </div>
          </Show>
        </div>
      </Panel>
      <Show when={isShowingMembers()}>
        <MemberBrowser word={word} onClose={() => setIsShowingMembers(false)} {...props} />
      </Show>
    </>
  );
};
