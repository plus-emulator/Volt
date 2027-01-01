import { Show } from 'solid-js';
import type { HabbiconControls } from '../habbicon-controls.ts';
import type { HabbiconBook } from './create-habbicon-book.ts';
import type { HabbiconOrder } from './create-habbicon-order.ts';
import type { PopupChoice } from './create-popup-choice.ts';
import { HabbiconPopup } from './habbicon-popup.tsx';

interface ChosenHabbiconProps {
  readonly book: HabbiconBook;
  readonly choice: PopupChoice;
  readonly controls: HabbiconControls;
  readonly isInTray: boolean;
  readonly onOrder: (order: HabbiconOrder) => void;
}

export const ChosenHabbicon = (props: ChosenHabbiconProps) => {
  const orderHabbicon = (habbiconId: number): void => {
    const order = props.book.findOrder(habbiconId);
    if (order) props.onOrder(order);
    props.choice.dismiss();
  };
  const leaveTray = (): void => {
    if (props.isInTray) props.choice.dismiss();
  };
  return (
    <Show when={props.choice.chosen()} keyed>
      {({ habbiconId, place }) => (
        <Show when={props.book.findHabbicon(habbiconId)}>
          {(habbicon) => (
            <HabbiconPopup
              habbicon={habbicon()}
              title={props.book.findTitle(habbiconId)}
              place={place}
              controls={props.controls}
              onBuy={() => orderHabbicon(habbiconId)}
              onAct={leaveTray}
              onClose={() => props.choice.dismissOnly(habbiconId)}
            />
          )}
        </Show>
      )}
    </Show>
  );
};
