import type { RoomListing } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { describeDuration } from '../describe-duration.ts';
import { useWindowTexts } from '../window-texts.tsx';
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
        <br />
        {readText('navigator.eventsettings.desc')}: {props.event.text}
        <br />
        {readText('roomad.event.expiration_time')} {describeDuration(props.event.minutesLeft)}
      </p>
    </div>
  );
};
