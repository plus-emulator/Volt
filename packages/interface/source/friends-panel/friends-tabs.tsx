import type { Friends } from '@volt/world';
import { createMemo } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import type { FriendsSection } from './friends-section.ts';

interface FriendsTabsProps {
  readonly friends: Friends;
  readonly openSection: FriendsSection | undefined;
  readonly onOpenSection: (section: FriendsSection) => void;
}

export const FriendsTabs = (props: FriendsTabsProps) => {
  const friendCount = followSource(props.friends, ({ friendsById }) => friendsById.size);
  const requestCount = followSource(props.friends, ({ requests }) => requests.length);
  const tabs = createMemo((): readonly SelectOption<FriendsSection>[] => {
    const requests = { value: 'requests', title: `Friend Requests (${requestCount()})` } as const;
    return [
      { value: 'friends', title: `Friends (${friendCount()})` },
      ...(requestCount() > 0 || props.openSection === 'requests' ? [requests] : []),
      { value: 'search', title: 'search' },
    ];
  });
  return <TabBar tabs={tabs()} chosen={props.openSection} onChoose={props.onOpenSection} />;
};
