import { createMemo, onSettled, Show } from 'solid-js';
import { PurchaseFooter } from '../catalogue-panel/purchase-footer.tsx';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createRoomEvent, type RoomEventPageProps } from './create-room-event.ts';
import { RoomEventFields } from './room-event-fields.tsx';
import styles from './room-event-page.module.css';

const EVENT_MINUTES = 120;

export const RoomEventPage = (props: RoomEventPageProps) => {
  const { commands, roomEvents } = props.controls.events;
  const rooms = followSource(roomEvents, (source) => source.rooms ?? []);
  const categories = followSource(roomEvents, (source) => source.categories);
  const { ask, buy, change, confirmation, draft, forgetRefusal, refusal, shortage } = createRoomEvent(props, () => ({
    roomId: rooms()[0]?.id ?? 0,
    categoryId: categories()[0]?.id ?? 0,
  }));
  const readText = useWindowTexts();
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  loadPanelArt('room-event');
  onSettled(() => {
    commands.requestRooms();
    commands.requestCategories();
  });
  return (
    <div class={styles['page']}>
      <p class={styles['promise']}>{readText('roomad.catalog_text', { duration: EVENT_MINUTES })}</p>
      <RoomEventFields
        rooms={rooms()}
        categories={categories()}
        draft={draft()}
        isDisabled={confirmation.stage() !== 'choosing'}
        onChange={change}
      />
      <ShortageCard purchase={shortage} links={props.controls.links} />
      <Show when={refusal()}>
        {(key) => <PlainAlert title={readText('roomad.error.title')} text={readText(key())} onClose={forgetRefusal} />}
      </Show>
      <PurchaseFooter
        purchase={confirmation}
        notice={confirmation.notice()}
        price={props.offer}
        summary={{ title: describer()(props.offer).title, artName: 'room-event-purchase', price: props.offer }}
        canStart
        locateImage={props.controls.locateImage}
        onStart={ask}
        onConfirm={buy}
      />
    </div>
  );
};
