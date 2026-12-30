import { ACHIEVEMENTS_LINK } from '../achievements-link.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface OwnSheetButtonsProps {
  readonly people: PeopleControls;
  readonly accountId: number;
}

export const OwnSheetButtons = (props: OwnSheetButtonsProps) => {
  const { announcements, avatar, profile } = props.people;
  return (
    <>
      <PushButton onPress={profile.changeFigure}>My clothes</PushButton>
      <PushButton onPress={() => avatar.express({ name: 'wave', signNumber: undefined })}>Wave</PushButton>
      <PushButton onPress={() => profile.open(props.accountId)}>
        <ArtIcon name="friend-open-homepage" title="" />
        Profile
      </PushButton>
      <PushButton onPress={() => announcements.links.follow(ACHIEVEMENTS_LINK)}>Achievements</PushButton>
    </>
  );
};
