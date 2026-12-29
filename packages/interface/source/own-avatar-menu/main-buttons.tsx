import { SubmenuButton } from '../avatar-menu/submenu-button.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

export type OwnSubmenu = 'dances' | 'expressions' | 'signs';

interface MainButtonsProps {
  readonly people: Pick<PeopleControls, 'announcements' | 'profile'>;
  readonly onOpenSubmenu: (submenu: OwnSubmenu) => void;
}

const RANKING_LINK = 'badge-leaderboard/show';

export const MainButtons = (props: MainButtonsProps) => (
  <>
    <PushButton onPress={props.people.profile.changeFigure}>My clothes</PushButton>
    <SubmenuButton title="Actions" onPress={() => props.onOpenSubmenu('expressions')} />
    <SubmenuButton title="Dance" onPress={() => props.onOpenSubmenu('dances')} />
    <SubmenuButton title="Signs" onPress={() => props.onOpenSubmenu('signs')} />
    <PushButton onPress={() => props.people.announcements.links.follow(RANKING_LINK)}>Badge ranking</PushButton>
  </>
);
