import { ACHIEVEMENTS_LINK } from '../achievements-link.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface OwnSheetButtonsProps {
  readonly controls: Pick<HotelControls, 'avatar' | 'links' | 'openPanel' | 'profile'>;
  readonly accountId: number;
}

export const OwnSheetButtons = (props: OwnSheetButtonsProps) => {
  const { avatar, links, profile } = props.controls;
  const readText = useWindowTexts();
  return (
    <>
      <PushButton onPress={() => props.controls.openPanel('figure')}>{readText('widget.memenu.myclothes')}</PushButton>
      <PushButton onPress={() => avatar.express({ name: 'wave', signNumber: undefined })}>
        {readText('widget.memenu.wave')}
      </PushButton>
      <PushButton onPress={() => profile.commands.open(props.accountId)}>
        <ArtIcon name="friend-open-homepage" title="" />
        Profile
      </PushButton>
      <PushButton onPress={() => links.follow(ACHIEVEMENTS_LINK)}>{readText('widget.memenu.achievements')}</PushButton>
    </>
  );
};
