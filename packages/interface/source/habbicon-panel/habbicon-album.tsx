import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { HabbiconBook } from './create-habbicon-book.ts';
import type { HabbiconOrder } from './create-habbicon-order.ts';
import type { HabbiconChoice } from './habbicon-grid.tsx';
import { HabbiconSetPage } from './habbicon-set-page.tsx';
import { SetRail } from './set-rail.tsx';

interface HabbiconAlbumProps {
  readonly book: HabbiconBook;
  readonly choice: HabbiconChoice;
  readonly controls: Pick<HotelControls, 'habbicons' | 'locateImage'>;
  readonly chosenSetId: number | undefined;
  readonly onChooseSet: (setId: number) => void;
  readonly onOrder: (order: HabbiconOrder) => void;
}

export const HabbiconAlbum = (props: HabbiconAlbumProps) => {
  const readText = useWindowTexts();
  const shownSet = () => props.book.sets().find(({ id }) => id === props.chosenSetId) ?? props.book.sets()[0];
  return (
    <Show
      when={shownSet()}
      fallback={<p>{readText(props.book.isLoaded() ? 'habbicon_book.empty.sets' : 'habbicon_book.loading')}</p>}
    >
      {(set) => (
        <>
          <SetRail
            sets={props.book.sets()}
            chosenId={set().id}
            findTitle={props.book.findSetTitle}
            onChoose={props.onChooseSet}
          />
          <HabbiconSetPage
            set={set()}
            title={props.book.findSetTitle(set())}
            description={props.book.findDescription(set())}
            choice={props.choice}
            controls={props.controls}
            onBuy={() => props.onOrder({ set: set(), habbicon: undefined })}
          />
        </>
      )}
    </Show>
  );
};
