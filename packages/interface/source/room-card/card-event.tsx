import type { RoomListing } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { measureAge } from '../measure-age.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { SECONDS_PER_MINUTE } from '../write-duration.ts';
import styles from './room-card.module.css';

const FEWEST_UNITS = 3;

export const CardEvent = (props: { readonly event: NonNullable<RoomListing['event']> }) => {
  const readText = useWindowTexts();
  const timeLeft = (): string => {
    const { amount, unit } = measureAge(props.event.minutesLeft * SECONDS_PER_MINUTE, FEWEST_UNITS);
    return readText(`friendlytime.${unit}`, { amount });
  };
  return (
    <div class={styles['event']}>
      <ArtIcon name="room-event" title="" />
      <p class={styles['words']}>
        <strong>
          {readText('navigator.eventsettings.name')}: {props.event.name}
        </strong>
        {readText('navigator.eventsettings.desc')}: {props.event.text}
        <br />
        {readText('roomad.event.expiration_time')} {timeLeft()}
      </p>
    </div>
  );
};
