import { type Avatar, findAvatarPermissions } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { FriendButton } from '../friend-button/friend-button.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { RefillButton } from '../player-menu/refill-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface PlayerSheetButtonsProps {
  readonly controls: Pick<
    HotelControls,
    'askForRespects' | 'avatar' | 'chatField' | 'friends' | 'player' | 'profile' | 'room' | 'trade'
  >;
  readonly target: Avatar;
  readonly onClose: () => void;
}

export const PlayerSheetButtons = (props: PlayerSheetButtonsProps) => {
  const { avatar, chatField, friends, player, profile, room, trade } = props.controls;
  const readText = useWindowTexts();
  const respectsLeft = followSource(player, ({ details }) => details?.respectsLeft ?? 0);
  const canTrade = followSource(room, (source) => findAvatarPermissions(source, props.target).canTrade);
  const whisper = (): void => {
    chatField.write(`:whisper ${props.target.name} `);
    props.onClose();
  };
  return (
    <>
      <FriendButton
        accountId={props.target.accountId}
        playerName={props.target.name}
        title={
          <>
            <ArtIcon name="friend-ask-for-friend" title="" />
            {readText('infostand.button.friend')}
          </>
        }
        controls={friends}
      />
      <PushButton onPress={whisper}>
        <ArtIcon name="friend-start-chat" title="" />
        {readText('infostand.button.whisper')}
      </PushButton>
      <Show when={canTrade()}>
        <PushButton onPress={() => trade.commands.start(props.target.roomIndex)}>
          <ArtIcon name="follow" title="" />
          {readText('infostand.button.trade')}
        </PushButton>
      </Show>
      <Show when={respectsLeft() > 0}>
        <PushButton onPress={() => avatar.respect(props.target.accountId)}>
          <ArtIcon name="favourite-chosen" title="" />
          {readText('infostand.button.respect', { count: respectsLeft() })}
        </PushButton>
      </Show>
      <RefillButton controls={props.controls}>
        <ArtIcon name="favourite-chosen" title="" />
      </RefillButton>
      <PushButton onPress={() => profile.commands.open(props.target.accountId)}>
        <ArtIcon name="friend-open-homepage" title="" />
        Profile
      </PushButton>
    </>
  );
};
