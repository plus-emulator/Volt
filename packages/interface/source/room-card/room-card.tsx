import type { RoomListing } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { describeDuration } from '../describe-duration.ts';
import { FactList } from '../fact-list/fact-list.tsx';
import { FavouriteButtons } from '../favourite-buttons/favourite-buttons.tsx';
import { followSource } from '../follow-source.ts';
import { GroupLink } from '../group-link/group-link.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './room-card.module.css';

interface RoomCardProps {
  readonly listing: RoomListing;
  readonly controls: NavigatorControls;
}

const TRADERS: Readonly<Record<RoomListing['trade'], string>> = {
  nobody: 'Nobody',
  owner: 'Only the owner',
  everyone: 'Everyone',
};

export const RoomCard = (props: RoomCardProps) => {
  const { browseRooms, groups, openProfile, openSettings, player, reportRoom } = props.controls;
  const isOwn = followSource(player, ({ details }) => details?.id === props.listing.ownerId);
  return (
    <div class={styles['card']}>
      <strong>{props.listing.name}</strong>
      <Show when={props.listing.description}>
        <p class={styles['description']}>{props.listing.description}</p>
      </Show>
      <Show when={props.listing.event}>
        {(event) => (
          <p class={styles['event']}>
            <strong>{event().name}</strong>
            <br />
            {event().text}
            <br />
            Ends in {describeDuration(event().minutesLeft)}
          </p>
        )}
      </Show>
      <FactList
        facts={{
          'Who may trade': TRADERS[props.listing.trade],
          'Most visitors': props.listing.capacity,
          Rating: props.listing.rating,
        }}
      />
      <Show when={props.listing.group}>
        {(group) => <GroupLink group={group()} note="The group of this room" controls={groups} />}
      </Show>
      <div class={styles['links']}>
        <LinkButton onPress={() => openProfile(props.listing.ownerId)}>Profile of {props.listing.ownerName}</LinkButton>
        <LinkButton onPress={() => browseRooms(`owner:${props.listing.ownerName}`)}>More of this owner</LinkButton>
        <For each={props.listing.tags}>
          {(tag) => <LinkButton onPress={() => browseRooms(`tag:${tag}`)}>#{tag}</LinkButton>}
        </For>
      </div>
      <FavouriteButtons navigation={props.controls} roomId={props.listing.id} />
      <Show
        when={!isOwn()}
        fallback={<PushButton onPress={() => openSettings(props.listing)}>Room settings</PushButton>}
      >
        <PushButton onPress={() => reportRoom(props.listing.id)}>
          <ArtIcon name="report" title="" /> Report this room
        </PushButton>
      </Show>
    </div>
  );
};
