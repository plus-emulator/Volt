import { type Element as SolidElement, Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { CLUB_CENTER_LINK } from '../club-controls.ts';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { ClubMark } from './club-mark.tsx';

interface ClubMoveButtonProps {
  readonly people: Pick<PeopleControls, 'announcements' | 'player'>;
  readonly isDisabled: boolean;
  readonly onPress: () => void;
  readonly children: SolidElement;
}

export const ClubMoveButton = (props: ClubMoveButtonProps) => {
  const { announcements, player } = props.people;
  const isClubMember = followSource(player, (source) => source.isClubMember);
  return (
    <Show
      when={isClubMember()}
      fallback={
        <PushButton onPress={() => announcements.links.follow(CLUB_CENTER_LINK)}>
          <span data-locked>{props.children}</span>
          <ClubMark />
        </PushButton>
      }
    >
      <MenuCommand isDisabled={props.isDisabled} onPress={props.onPress}>
        {props.children}
        <ClubMark />
      </MenuCommand>
    </Show>
  );
};
