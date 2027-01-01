import { hasGivenRights, type RoomListing } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followFavourite } from '../follow-favourite.ts';
import { followSource } from '../follow-source.ts';
import styles from './room-summary.module.css';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface RoomSummaryMarksProps {
  readonly controls: Pick<HotelControls, 'navigation' | 'ownership' | 'player'>;
  readonly rightsLevel: number;
  readonly listing: RoomListing;
}

export const RoomSummaryMarks = (props: RoomSummaryMarksProps) => {
  const text = useWindowTexts();
  const { changeFavourite, commands, navigator } = props.controls.navigation;
  const { isFavourite, isHome } = followFavourite(navigator, () => props.listing.id);
  const isOwn = followSource(props.controls.player, ({ details }) => details?.id === props.listing.ownerId);
  const [isGivingUp, setIsGivingUp] = createSignal(false);
  return (
    <div class={styles['marks']} data-own={isOwn() ? '' : undefined}>
      <Show when={hasGivenRights(props)}>
        <ArtButton
          icon="room-rights"
          title="⊖"
          label={text('navigator.roominfo.removerights.tooltip')}
          onPress={() => setIsGivingUp(true)}
        />
      </Show>
      <ArtButton
        icon={isHome() ? 'room-home-chosen' : 'room-home'}
        title={isHome() ? '⌂✓' : '⌂'}
        label={text(isHome() ? 'navigator.homeroom' : 'navigator.roominfo.makehome.tooltip')}
        onPress={() => {
          if (!isHome()) commands.chooseHomeRoom(props.listing.id);
        }}
      />
      <Show when={!isOwn()}>
        <ArtButton
          icon={isFavourite() ? 'room-favourite-chosen' : 'room-favourite'}
          title={isFavourite() ? '♥' : '♡'}
          label={text(isFavourite() ? 'navigator.favourite.tooltip' : 'navigator.makefavourite.tooltip')}
          onPress={() => changeFavourite(props.listing.id, !isFavourite())}
        />
      </Show>
      <Show when={isGivingUp()}>
        <ConfirmationCard
          question={text('navigator.roomsettings.remove_my_rights.title')}
          consequence={text('navigator.roomsettings.remove_my_rights.description', { roomname: props.listing.name })}
          confirmTitle={text('generic.ok')}
          onConfirm={props.controls.ownership.commands.giveUpRights}
          onClose={() => setIsGivingUp(false)}
        />
      </Show>
    </div>
  );
};
