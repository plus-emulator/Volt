import type { RoomListing } from '@volt/world';
import { For, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { CardCommands } from './card-commands.tsx';
import { CardEvent } from './card-event.tsx';
import { CardGroupMarks } from './card-group-marks.tsx';
import { CardHeading } from './card-heading.tsx';
import { CardOwners } from './card-owners.tsx';
import styles from './room-card.module.css';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

interface RoomCardProps {
  readonly listing: RoomListing;
  readonly controls: Pick<HotelControls, 'groups' | 'locateImage' | 'navigator' | 'player' | 'profile'>;
  readonly onClose: () => void;
}

const TRADING: Readonly<Record<RoomListing['trade'], WindowTextKey>> = {
  nobody: 'trading.mode.not.allowed',
  owner: 'trading.mode.controller',
  everyone: 'trading.mode.free',
};

export const RoomCard = (props: RoomCardProps) => {
  const { browse } = props.controls.navigator.browsing;
  const readText = useWindowTexts();
  return (
    <div class={styles['card']}>
      <CardHeading {...props} />
      <Show when={props.listing.hasKnownOwner || props.listing.group}>
        <CardOwners {...props} />
      </Show>
      <div class={styles['details']}>
        <dl class={styles['facts']}>
          <dt>{readText('navigator.roompopup.property.trading')}</dt>
          <dd>{readText(TRADING[props.listing.trade])}</dd>
          <dt>{readText('navigator.roompopup.property.max_users')}</dt>
          <dd>{props.listing.capacity}</dd>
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
                browse(`tag:${tag}`);
              }}
            >
              #{tag}
            </button>
          )}
        </For>
        <Show when={props.listing.group}>
          {(group) => <CardGroupMarks groupId={group().id} controls={props.controls} />}
        </Show>
      </div>
      <Show when={props.listing.event}>{(event) => <CardEvent event={event()} />}</Show>
    </div>
  );
};
