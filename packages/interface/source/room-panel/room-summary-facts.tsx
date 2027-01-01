import type { RoomListing } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import styles from './room-summary.module.css';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface RoomSummaryFactsProps {
  readonly controls: Pick<HotelControls, 'navigator' | 'profile' | 'reputation'>;
  readonly listing: RoomListing;
}

export const RoomSummaryFacts = (props: RoomSummaryFactsProps) => {
  const text = useWindowTexts();
  const rating = followSource(props.controls.reputation.reputation, (source) => source.rating);
  const canRate = followSource(props.controls.reputation.reputation, (source) => source.canRate);
  return (
    <div class={styles['facts']}>
      <strong class={styles['name']}>{props.listing.name}</strong>
      <Show when={props.listing.hasKnownOwner}>
        <button
          class={styles['owner']}
          type="button"
          title={text('infostand.profile.link.tooltip')}
          onClick={() => props.controls.profile.commands.open(props.listing.ownerId)}
        >
          <b class={styles['caption']}>{text('navigator.roomownercaption')}</b>
          <ArtIcon name="friend-profile" title="" />
          {props.listing.ownerName}
        </button>
      </Show>
      <span class={styles['rating']}>
        <b class={styles['caption']}>{text('navigator.roomrating')}</b>
        {rating()}
        <Show when={canRate()}>
          <ArtButton
            icon="room-praise"
            title="👍"
            label={text('navigator.rateroom')}
            onPress={props.controls.reputation.commands.praise}
          />
        </Show>
      </span>
      <div class={styles['tags']}>
        <For each={props.listing.tags}>
          {(tag) => (
            <button
              class={styles['tag']}
              type="button"
              onClick={() => props.controls.navigator.browsing.browse(`tag:${tag}`)}
            >
              #{tag}
            </button>
          )}
        </For>
      </div>
      <Show when={props.listing.description}>
        <p class={styles['description']}>{props.listing.description}</p>
      </Show>
    </div>
  );
};
