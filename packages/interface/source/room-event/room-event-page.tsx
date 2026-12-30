import { createMemo, onSettled, Show } from 'solid-js';
import { PurchaseFooter } from '../catalogue-panel/purchase-footer.tsx';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { createRoomEvent, type RoomEventPageProps } from './create-room-event.ts';
import { RoomEventFields } from './room-event-fields.tsx';
import styles from './room-event-page.module.css';

export const RoomEventPage = (props: RoomEventPageProps) => {
  const { commands, roomEvents } = props.controls.events;
  const { ask, buy, canStart, change, confirmation, draft } = createRoomEvent(props);
  const rooms = followSource(roomEvents, (source) => source.rooms ?? []);
  const isRoomMissing = followSource(roomEvents, (source) => source.rooms?.length === 0);
  const categories = followSource(roomEvents, (source) => source.categories);
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  loadPanelArt('room-event');
  onSettled(() => {
    commands.requestRooms();
    commands.requestCategories();
  });
  return (
    <div class={styles['page']}>
      <Show when={!isRoomMissing()} fallback={<p>You have no room without an event.</p>}>
        <RoomEventFields
          rooms={rooms()}
          categories={categories()}
          draft={draft()}
          isDisabled={confirmation.stage() !== 'choosing'}
          onChange={change}
        />
      </Show>
      <PurchaseFooter
        purchase={confirmation}
        notice={confirmation.notice()}
        price={props.offer}
        summary={{ title: describer()(props.offer).title, artName: 'room-event-purchase', price: props.offer }}
        canStart={canStart()}
        locateImage={props.controls.locateImage}
        onStart={ask}
        onConfirm={buy}
      />
    </div>
  );
};
