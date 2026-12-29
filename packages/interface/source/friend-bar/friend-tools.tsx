import type { Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { BarDivider } from '../bar-divider/bar-divider.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import { ConversationsButton } from './conversations-button.tsx';
import styles from './friend-bar.module.css';

interface FriendToolsProps {
  readonly controls: FriendsControls;
  readonly children: SolidElement;
  readonly onFindFriends: () => void;
}

export const FriendTools = (props: FriendToolsProps) => (
  <div class={styles['tools']}>
    <BarDivider />
    {props.children}
    <ToolbarButton
      icon={<ArtIcon name="find-friends" title="Search" />}
      iconAt={[0, 0]}
      title="Search friends"
      onPress={props.onFindFriends}
    />
    <ConversationsButton controls={props.controls} />
  </div>
);
