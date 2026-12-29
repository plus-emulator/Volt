import { hasGivenRights, type RoomListing } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followFavourite, MOST_FAVOURITES } from '../follow-favourite.ts';
import { followSource } from '../follow-source.ts';
import type { RoomSummaryProps } from './room-summary.tsx';
import styles from './room-summary.module.css';

interface RoomSummaryMarksProps extends Pick<RoomSummaryProps, 'navigation' | 'ownership' | 'player' | 'rightsLevel'> {
  readonly listing: RoomListing;
}

export const RoomSummaryMarks = (props: RoomSummaryMarksProps) => {
  const { changeFavourite, chooseHomeRoom, navigator } = props.navigation;
  const { isFavourite, isFull, isHome } = followFavourite(navigator, () => props.listing.id);
  const isOwn = followSource(props.player, ({ details }) => details?.id === props.listing.ownerId);
  const [isGivingUp, setIsGivingUp] = createSignal(false);
  const describeFavourite = (): string => {
    if (isFull()) return `You have ${MOST_FAVOURITES} favorites already`;
    return isFavourite() ? 'Remove from favorites' : 'Add this room to your favorites';
  };
  return (
    <div class={styles['marks']} data-own={isOwn() ? '' : undefined}>
      <Show when={hasGivenRights(props)}>
        <ArtButton
          icon="room-rights"
          title="⊖"
          label="Remove my rights from this room"
          onPress={() => setIsGivingUp(true)}
        />
      </Show>
      <ArtButton
        icon={isHome() ? 'room-home-chosen' : 'room-home'}
        title={isHome() ? '⌂✓' : '⌂'}
        label={isHome() ? 'Your Home Room' : 'Set this room as your Home Room'}
        onPress={() => {
          if (!isHome()) chooseHomeRoom(props.listing.id);
        }}
      />
      <Show when={!isOwn()}>
        <ArtButton
          icon={isFavourite() ? 'room-favourite-chosen' : 'room-favourite'}
          title={isFavourite() ? '♥' : '♡'}
          label={describeFavourite()}
          onPress={() => {
            if (!isFull()) changeFavourite(props.listing.id, !isFavourite());
          }}
        />
      </Show>
      <Show when={isGivingUp()}>
        <ConfirmationCard
          question="Give up your rights in this room?"
          consequence="Only the owner can give them back."
          confirmTitle="Give up my rights"
          onConfirm={props.ownership.giveUpRights}
          onClose={() => setIsGivingUp(false)}
        />
      </Show>
    </div>
  );
};
