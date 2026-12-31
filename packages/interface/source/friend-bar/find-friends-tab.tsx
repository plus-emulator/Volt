import { lazy } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import styles from './friend-tab.module.css';
import { TabFrame } from './tab-frame.tsx';

const FinderOffer = lazy(() => import('./finder-offer.tsx'), { export: 'FinderOffer' });

export const FindFriendsTab = (props: { readonly onMeetPlayers: () => void }) => {
  const readText = useFirstRoomTexts();
  return (
    <TabFrame
      look="finder"
      header={(menuId) => (
        <button class={styles['finder']} type="button" popovertarget={menuId}>
          <ArtIcon name="new-friend" title="" />
          <span>{readText('friend.bar.find.title')}</span>
        </button>
      )}
    >
      {(menuId) => <FinderOffer menuId={menuId} onAccept={props.onMeetPlayers} />}
    </TabFrame>
  );
};
