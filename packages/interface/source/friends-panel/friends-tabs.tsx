import type { Friends } from '@volt/world';
import { createMemo } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { FriendsSection } from './friends-section.ts';

interface FriendsTabsProps {
  readonly friends: Friends;
  readonly openSection: FriendsSection | undefined;
  readonly onOpenSection: (section: FriendsSection) => void;
}

export const FriendsTabs = (props: FriendsTabsProps) => {
  const readText = useWindowTexts();
  const friendCount = followSource(props.friends, ({ friendsById }) => friendsById.size);
  const requestCount = followSource(props.friends, ({ requests }) => requests.length);
  const tabs = createMemo((): readonly SelectOption<FriendsSection>[] => {
    const requests = {
      value: 'requests',
      title: `${readText('friendlist.tab.friendrequests')} (${requestCount()})`,
    } as const;
    return [
      { value: 'friends', title: `${readText('friendlist.friends')} (${friendCount()})` },
      ...(requestCount() > 0 || props.openSection === 'requests' ? [requests] : []),
      { value: 'search', title: readText('generic.search') },
    ];
  });
  return <TabBar tabs={tabs()} chosen={props.openSection} onChoose={props.onOpenSection} />;
};
