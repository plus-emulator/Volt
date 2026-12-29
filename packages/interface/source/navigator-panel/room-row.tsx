import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { RoomCard } from '../room-card/room-card.tsx';
import { RoomEntry, type RoomEntryProps } from './room-entry.tsx';
import { findRowStyles } from './find-row-styles.ts';

export const RoomRow = (props: RoomEntryProps) => {
  const [isCardOpen, setIsCardOpen] = createSignal(false);
  const styles = () => findRowStyles(props.hasPicture);
  return (
    <>
      <div class={styles()['row']}>
        <RoomEntry {...props} />
        <button
          class={styles()['about']}
          type="button"
          aria-label={`About ${props.listing.name}`}
          aria-pressed={isCardOpen() ? 'true' : 'false'}
          onClick={() => setIsCardOpen((isOpen) => !isOpen)}
        >
          <ArtIcon name="room-card" title="i" />
        </button>
      </div>
      <Show when={isCardOpen()}>
        <RoomCard listing={props.listing} controls={props.controls} />
      </Show>
    </>
  );
};
