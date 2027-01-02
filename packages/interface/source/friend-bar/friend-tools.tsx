import type { Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { BarDivider } from '../bar-divider/bar-divider.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import { OpenConversationsButton } from './open-conversations-button.tsx';
import styles from './friend-bar.module.css';

interface FriendToolsProps {
  readonly controls: FriendsControls;
  readonly children: SolidElement;
  readonly onFindFriends: () => void;
}

export const FriendTools = (props: FriendToolsProps) => {
  const readText = useFirstRoomTexts();
  return (
    <div class={styles['tools']}>
      <BarDivider />
      {props.children}
      <ToolbarButton
        landmark="find-friends"
        icon={<ArtIcon name="find-friends" title="" />}
        iconAt={[0, 0]}
        title={readText('friend.bar.search.title')}
        onPress={props.onFindFriends}
      />
      <OpenConversationsButton controls={props.controls} />
    </div>
  );
};
