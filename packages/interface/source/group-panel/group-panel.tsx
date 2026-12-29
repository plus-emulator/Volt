import type { GroupDetails } from '@volt/world';
import { createSignal, Loading, Match, Show, Switch } from 'solid-js';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { Panel } from '../panel/panel.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { FriendInviter } from './friend-inviter.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-panel.module.css';
import { GroupSummary } from './group-summary.tsx';
import { ManagePage } from './manage-page.tsx';
import { MemberBrowser } from './member-browser.tsx';

type Tab = 'about' | 'members' | 'invite' | 'manage';

const TABS: readonly {
  readonly value: Tab;
  readonly title: string;
  readonly isShown: (details: GroupDetails) => boolean;
}[] = [
  { value: 'about', title: 'About', isShown: () => true },
  { value: 'members', title: 'Members', isShown: () => true },
  { value: 'invite', title: 'Invite', isShown: ({ canInvite }) => canInvite },
  { value: 'manage', title: 'Manage', isShown: ({ role }) => role === 'owner' },
];

export const GroupPanel = (props: GroupPanelProps) => {
  const [chosenTab, setChosenTab] = createSignal<Tab>('about');
  const shownTabs = () => TABS.filter(({ isShown }) => isShown(props.details));
  const tab = () => (shownTabs().some(({ value }) => value === chosenTab()) ? chosenTab() : 'about');
  return (
    <Panel title={props.details.name} onClose={props.controls.openGroup.close}>
      <div class={styles['group']}>
        <TabBar tabs={shownTabs()} chosen={tab()} onChoose={setChosenTab}>
          {(name) => (
            <Show when={name === 'members'}>
              <CountBadge count={props.details.requestCount} label="requests to join" />
            </Show>
          )}
        </TabBar>
        <Loading>
          <Switch>
            <Match when={tab() === 'about'}>
              <GroupSummary {...props} />
            </Match>
            <Match when={tab() === 'members'}>
              <MemberBrowser {...props} />
            </Match>
            <Match when={tab() === 'invite'}>
              <FriendInviter {...props} />
            </Match>
            <Match when={tab() === 'manage'}>
              <ManagePage {...props} />
            </Match>
          </Switch>
        </Loading>
      </div>
    </Panel>
  );
};
