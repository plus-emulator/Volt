import { onSettled, Show } from 'solid-js';
import { PurchaseFooter } from '../catalogue-panel/purchase-footer.tsx';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createRoomEvent, type RoomEventPageProps } from './create-room-event.ts';
import { RoomEventFields } from './room-event-fields.tsx';
import styles from './room-event-page.module.css';

const EVENT_MINUTES = 120;

export const RoomEventPage = (props: RoomEventPageProps) => {
  const readText = useWindowTexts();
  const { commands } = props.controls.roomEvents;
  const form = createRoomEvent(props);
  const { confirmation } = form;
  loadPanelArt('room-event');
  onSettled(() => {
    commands.requestRooms();
    commands.requestCategories();
  });
  return (
    <div class={styles['page']}>
      <p class={styles['text']}>{readText('roomad.catalog_text', { duration: EVENT_MINUTES })}</p>
      <RoomEventFields form={form} />
      <PurchaseFooter
        purchase={confirmation}
        notice={confirmation.notice()}
        price={props.offer}
        summary={{ title: readText('roomad.catalog_header'), artName: 'room-event-purchase', price: props.offer }}
        canStart
        locateImage={props.controls.locateImage}
        onStart={form.ask}
        onConfirm={form.buy}
      />
      <ShortageCard purchase={form.shortage} links={props.controls.links} />
      <Show when={form.problem()}>
        {(problem) => (
          <PlainAlert title={readText('roomad.error.title')} text={readText(problem())} onClose={form.forgetProblem} />
        )}
      </Show>
    </div>
  );
};
