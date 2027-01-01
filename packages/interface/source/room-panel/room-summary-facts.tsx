import type { RoomListing } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { RoomSummaryProps } from './room-summary.tsx';
import styles from './room-summary.module.css';
import { useWindowTexts } from '../window-texts.tsx';

interface RoomSummaryFactsProps extends Pick<RoomSummaryProps, 'navigation' | 'reputation'> {
  readonly listing: RoomListing;
}

export const RoomSummaryFacts = (props: RoomSummaryFactsProps) => {
  const text = useWindowTexts();
  const rating = followSource(props.reputation.reputation, (source) => source.rating);
  const canRate = followSource(props.reputation.reputation, (source) => source.canRate);
  return (
    <div class={styles['facts']}>
      <strong class={styles['name']}>{props.listing.name}</strong>
      <Show when={props.listing.hasKnownOwner}>
        <button
          class={styles['owner']}
          type="button"
          title={text('infostand.profile.link.tooltip')}
          onClick={() => props.navigation.openProfile(props.listing.ownerId)}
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
            onPress={props.reputation.commands.praise}
          />
        </Show>
      </span>
      <div class={styles['tags']}>
        <For each={props.listing.tags}>
          {(tag) => (
            <button class={styles['tag']} type="button" onClick={() => props.navigation.browsing.browse(`tag:${tag}`)}>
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
