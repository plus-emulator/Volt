import { ACHIEVEMENTS_LINK } from '../achievements-link.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface OwnSheetButtonsProps {
  readonly people: PeopleControls;
  readonly accountId: number;
}

export const OwnSheetButtons = (props: OwnSheetButtonsProps) => {
  const { announcements, avatar, profile } = props.people;
  const readText = useWindowTexts();
  return (
    <>
      <PushButton onPress={profile.changeFigure}>{readText('widget.memenu.myclothes')}</PushButton>
      <PushButton onPress={() => avatar.express({ name: 'wave', signNumber: undefined })}>
        {readText('widget.memenu.wave')}
      </PushButton>
      <PushButton onPress={() => profile.open(props.accountId)}>
        <ArtIcon name="friend-open-homepage" title="" />
        Profile
      </PushButton>
      <PushButton onPress={() => announcements.links.follow(ACHIEVEMENTS_LINK)}>
        {readText('widget.memenu.achievements')}
      </PushButton>
    </>
  );
};
