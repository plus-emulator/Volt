import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import styles from './event-card.module.css';

export const EventIcon = (props: { readonly locateImage: (path: string) => string }) => (
  <HotelPicture class={styles['icon']} url={props.locateImage('Events/event_icon.png')} />
);
