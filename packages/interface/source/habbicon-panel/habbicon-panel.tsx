import { createSignal, onSettled, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { viewNewThings } from '../view-new-things.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { AlbumHeader } from './album-header.tsx';
import { ChosenHabbicon } from './chosen-habbicon.tsx';
import { createHabbiconBook, type HabbiconBook } from './create-habbicon-book.ts';
import type { HabbiconOrder } from './create-habbicon-order.ts';
import { createPopupChoice } from './create-popup-choice.ts';
import { HabbiconAlbum } from './habbicon-album.tsx';
import styles from './habbicon-panel.module.css';
import { HabbiconPurchase } from './habbicon-purchase.tsx';
import { HabbiconTray, type TrayName } from './habbicon-tray.tsx';

interface HabbiconPanelProps {
  readonly controls: Pick<HotelControls, 'catalogue' | 'habbicons' | 'locateImage' | 'newThings' | 'purse'>;
  readonly onClose: () => void;
}

const TABS = [
  { value: undefined, titleKey: 'habbicon_book.tab.all_sets' },
  { value: 'owned', titleKey: 'habbicon_book.tab.owned' },
  { value: 'favourites', titleKey: 'habbicon_book.tab.favourited' },
] as const;

interface HabbiconHubProps {
  readonly book: HabbiconBook;
  readonly controls: Pick<HotelControls, 'habbicons' | 'locateImage'>;
  readonly onOrder: (order: HabbiconOrder) => void;
}

const HUB_RULES: WindowRules = { size: [560, 570], place: 'center' };

const HabbiconHub = (props: HabbiconHubProps) => {
  const readText = useWindowTexts();
  const choice = createPopupChoice(props.book.findTitle);
  const [tab, setTab] = createSignal<TrayName>();
  const [chosenSetId, setChosenSetId] = createSignal<number>();
  return (
    <div class={styles['hub']} onWheel={choice.dismiss}>
      <AlbumHeader sets={props.book.sets()} />
      <div class={styles['tabs']}>
        <TabBar
          tabs={TABS.map(({ titleKey, value }) => ({ value, title: readText(titleKey) }))}
          chosen={tab()}
          onChoose={setTab}
        />
      </div>
      <div class={styles['body']}>
        <Show
          when={tab()}
          keyed
          fallback={
            <HabbiconAlbum
              book={props.book}
              choice={choice}
              controls={props.controls}
              chosenSetId={chosenSetId()}
              onChooseSet={setChosenSetId}
              onOrder={props.onOrder}
            />
          }
        >
          {(shown) => <HabbiconTray shown={shown} book={props.book} choice={choice} />}
        </Show>
      </div>
      <ChosenHabbicon
        book={props.book}
        choice={choice}
        controls={props.controls}
        isInTray={tab() !== undefined}
        onOrder={props.onOrder}
      />
    </div>
  );
};

export const HabbiconPanel = (props: HabbiconPanelProps) => {
  loadPanelArt('habbicons', 'people');
  const readText = useWindowTexts();
  const { newThings } = props.controls;
  const { commands } = props.controls.habbicons;
  const book = createHabbiconBook(props.controls.habbicons);
  const [order, setOrder] = createSignal<HabbiconOrder>();
  viewNewThings(newThings, 'habbicon');
  onSettled(commands.request);
  return (
    <>
      <Panel title={readText('habbicon_book.title')} rules={HUB_RULES} onClose={props.onClose}>
        <HabbiconHub book={book} controls={props.controls} onOrder={setOrder} />
      </Panel>
      <Show when={order()} keyed>
        {(shown) => (
          <HabbiconPurchase order={shown} book={book} controls={props.controls} onClose={() => setOrder(undefined)} />
        )}
      </Show>
    </>
  );
};
