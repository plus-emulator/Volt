import type { RoomListing } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { describeTimeSpan } from '../measure-age.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { SECONDS_PER_MINUTE } from '../write-duration.ts';
import styles from './room-card.module.css';

export const CardEvent = (props: { readonly event: NonNullable<RoomListing['event']> }) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['event']}>
      <ArtIcon name="room-event" title="" />
      <p class={styles['words']}>
        <strong>
          {readText('navigator.eventsettings.name')}: {props.event.name}
        </strong>
        {readText('navigator.eventsettings.desc')}: {props.event.text}
        <br />
        {readText('roomad.event.expiration_time')}{' '}
        {describeTimeSpan(readText, props.event.minutesLeft * SECONDS_PER_MINUTE, '')}
      </p>
    </div>
  );
};
