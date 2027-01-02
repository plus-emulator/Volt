import { isRoomOwner } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './event-card.module.css';
import { EventEditing } from './event-editing.tsx';
import { EventIcon } from './event-icon.tsx';

export interface EventCardProps {
  readonly controls: Pick<HotelControls, 'locateImage' | 'room' | 'roomEvents'>;
  readonly onPromote: () => void;
}

const EventOffer = (props: EventCardProps) => {
  const readText = useWindowTexts();
  return (
    <aside class={styles['card']} data-part="side-card" data-folded="">
      <button class={styles['cover']} data-part="fold-button" type="button" onClick={() => props.onPromote()}>
        <EventIcon locateImage={props.controls.locateImage} />
        <u class={styles['offer']}>{readText('roomad.get.event')}</u>
      </button>
    </aside>
  );
};

export const EventCard = (props: EventCardProps) => {
  const readText = useWindowTexts();
  const { room } = props.controls;
  const { roomEvents } = props.controls.roomEvents;
  const running = followSource(roomEvents, (source) => source.running);
  const isOwner = followSource(room, isRoomOwner);
  const [isUnfolded, setIsUnfolded] = createSignal(true);
  return (
    <Show when={running()} fallback={<EventOffer {...props} />}>
      {(event) => (
        <aside class={styles['card']} data-part="side-card" data-folded={isUnfolded() ? undefined : ''}>
          <button
            class={styles['cover']}
            data-part="fold-button"
            type="button"
            aria-expanded={isUnfolded() ? 'true' : 'false'}
            onClick={() => setIsUnfolded((wasUnfolded) => !wasUnfolded)}
          >
            <EventIcon locateImage={props.controls.locateImage} />
            <strong class={styles['name']}>{event().name}</strong>
          </button>
          <Show when={isUnfolded()}>
            <p class={styles['text']}>{event().text}</p>
            <Show
              when={isOwner()}
              fallback={<strong class={styles['progress']}>{readText('navigator.eventinprogress')}</strong>}
            >
              <EventEditing event={event()} controls={props.controls} onPromote={props.onPromote} />
            </Show>
          </Show>
        </aside>
      )}
    </Show>
  );
};
