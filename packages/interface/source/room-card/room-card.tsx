import type { RoomListing } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { describeDuration } from '../describe-duration.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { CardCommands } from './card-commands.tsx';
import { CardHeading } from './card-heading.tsx';
import { CardOwners } from './card-owners.tsx';
import styles from './room-card.module.css';

interface RoomCardProps {
  readonly listing: RoomListing;
  readonly controls: NavigatorControls;
  readonly onClose: () => void;
}

const TRADING: Readonly<Record<RoomListing['trade'], string>> = {
  nobody: 'Not Allowed',
  owner: 'Users With Rights',
  everyone: 'Allowed',
};

export const RoomCard = (props: RoomCardProps) => {
  const { browseRooms } = props.controls;
  return (
    <div class={styles['card']}>
      <CardHeading {...props} />
      <CardOwners {...props} />
      <div class={styles['details']}>
        <dl class={styles['facts']}>
          <dt>Trading</dt>
          <dd>{TRADING[props.listing.trade]}</dd>
          <dt>Max Users</dt>
          <dd>{props.listing.capacity}</dd>
          <dt>Ranking</dt>
          <dd>{props.listing.rating}</dd>
        </dl>
        <CardCommands {...props} />
      </div>
      <div class={styles['tags']}>
        <For each={props.listing.tags}>
          {(tag) => (
            <button
              class={styles['tag']}
              type="button"
              onClick={() => {
                props.onClose();
                browseRooms(`tag:${tag}`);
              }}
            >
              #{tag}
            </button>
          )}
        </For>
      </div>
      <Show when={props.listing.event}>
        {(event) => (
          <div class={styles['event']}>
            <ArtIcon name="room-event" title="" />
            <p class={styles['words']}>
              <strong>Event name: {event().name}</strong>
              <br />
              Event description: {event().text}
              <br />
              Expiring: {describeDuration(event().minutesLeft)}
            </p>
          </div>
        )}
      </Show>
    </div>
  );
};
