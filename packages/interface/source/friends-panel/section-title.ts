import type { Friends } from '@volt/world';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { FriendsSection } from './friends-section.ts';

const SECTION_TEXTS = {
  friends: { title: 'friendlist.friends', tip: 'friendlist.tip.tab.1' },
  requests: { title: 'friendlist.tab.friendrequests', tip: 'friendlist.tip.tab.2' },
  search: { title: 'generic.search', tip: 'friendlist.tip.tab.3' },
} as const satisfies Record<FriendsSection, unknown>;

const countSubjects = ({ foundPlayers, friendsById, requests }: Friends, section: FriendsSection): number => {
  if (section === 'requests') return requests.length;
  if (section === 'search') return foundPlayers?.length ?? 0;
  return friendsById.values().reduce((count, { isOnline }) => count + Number(isOnline), 0);
};

export const createSectionTitle = (friends: Friends, section: FriendsSection) => {
  const readText = useWindowTexts();
  const count = followSource(friends, (source) => countSubjects(source, section));
  return {
    title: () => `${readText(SECTION_TEXTS[section].title)} (${count()})`,
    tip: () => readText(SECTION_TEXTS[section].tip),
  };
};
