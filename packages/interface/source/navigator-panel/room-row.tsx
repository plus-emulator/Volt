import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { CardSpot } from './create-card-spot.ts';
import { findRowStyles } from './find-row-styles.ts';
import { ROOM_CARD_ID } from './open-room-card.tsx';
import { RoomEntry, type RoomEntryProps } from './room-entry.tsx';

interface RoomRowProps extends RoomEntryProps {
  readonly cardSpot: CardSpot;
}

export const RoomRow = (props: RoomRowProps) => {
  const styles = () => findRowStyles(props.hasPicture);
  const hasCard = () => props.cardSpot.listing() === props.listing;
  return (
    <div
      class={styles()['row']}
      onPointerEnter={({ pointerType }) => {
        if (pointerType === 'mouse' && props.cardSpot.isOpen()) props.cardSpot.moveTo(props.listing);
      }}
    >
      <RoomEntry {...props} />
      <button
        class={styles()['about']}
        type="button"
        aria-label={`About ${props.listing.name}`}
        popovertarget={ROOM_CARD_ID}
        popovertargetaction={hasCard() && props.cardSpot.isOpen() ? 'hide' : 'show'}
        style={hasCard() ? { 'anchor-name': '--room-card' } : undefined}
        onClick={() => props.cardSpot.moveTo(props.listing)}
      >
        <ArtIcon name="room-card" title="i" />
      </button>
    </div>
  );
};
