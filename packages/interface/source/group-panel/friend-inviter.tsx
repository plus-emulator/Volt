import { createMemo, createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { findFriends, sortFriends } from '../friends-panel/arrange-friends.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PlayerFace } from '../player-face/player-face.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './friend-inviter.module.css';
import type { GroupPanelProps } from './group-panel-props.ts';
import type { GroupWord } from '../group-words/group-words.ts';

const ROW_HEIGHT = 54;
const LONGEST_NAME = 25;

interface FriendInviterProps extends GroupPanelProps {
  readonly word: GroupWord;
  readonly onClose: () => void;
}

const INVITER_RULES: WindowRules = { size: [370, 437], place: 'center', margins: [36, 3, 3] };

export const FriendInviter = (props: FriendInviterProps) => {
  const friendsById = followSource(props.friends, (source) => source.friendsById);
  const [searchText, setSearchText] = createSignal('');
  const friends = createMemo(() => findFriends(sortFriends(friendsById()), searchText()));
  return (
    <Panel
      title={props.word('groups.invite_friends.title', 'Invite friends')}
      rules={INVITER_RULES}
      onClose={() => props.onClose()}
    >
      <div class={styles['inviter']}>
        <strong class={styles['name']}>{props.details.name}</strong>
        <div class={styles['search']}>
          <ArtIcon name="group-search" title="" />
          <TextField
            type="search"
            label={props.word('groups.invite_friends.search', 'Search friends')}
            longestText={LONGEST_NAME}
            onInput={setSearchText}
          />
        </div>
        <div class={styles['list']}>
          <Show
            when={friends().length > 0}
            fallback={<p class={styles['empty']}>{props.word('groups.invite_friends.empty', 'No friends found')}</p>}
          >
            <VirtualGrid entries={friends()} cellHeight={ROW_HEIGHT}>
              {(friend) => (
                <div class={styles['row']}>
                  <span class={styles['face']}>
                    <PlayerFace figure={friend().figure} />
                  </span>
                  <span class={styles['friend']}>{friend().name}</span>
                  <PushButton
                    label={`Invite ${friend().name}`}
                    onPress={() => props.controls.members.inviteFriend(props.details.id, friend().id)}
                  >
                    {props.word('groups.invite_friends.invite', 'Invite')}
                  </PushButton>
                </div>
              )}
            </VirtualGrid>
          </Show>
        </div>
      </div>
    </Panel>
  );
};
