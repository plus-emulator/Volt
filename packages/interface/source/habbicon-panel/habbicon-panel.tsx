import { createSignal, onSettled, Show } from 'solid-js';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { viewNewThings } from '../view-new-things.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { AlbumHeader } from './album-header.tsx';
import { createHabbiconBook, type HabbiconBook } from './create-habbicon-book.ts';
import type { HabbiconOrder } from './create-habbicon-order.ts';
import { createPopupChoice } from './create-popup-choice.ts';
import { HabbiconAlbum } from './habbicon-album.tsx';
import styles from './habbicon-panel.module.css';
import { HabbiconPopup } from './habbicon-popup.tsx';
import { HabbiconPurchase } from './habbicon-purchase.tsx';
import { HabbiconTray, type TrayName } from './habbicon-tray.tsx';

interface HabbiconPanelProps {
  readonly controls: HabbiconControls;
  readonly onClose: () => void;
}

const TABS = [
  { value: undefined, titleKey: 'habbicon_book.tab.all_sets' },
  { value: 'owned', titleKey: 'habbicon_book.tab.owned' },
  { value: 'favourites', titleKey: 'habbicon_book.tab.favourited' },
] as const;

interface HabbiconHubProps {
  readonly book: HabbiconBook;
  readonly controls: HabbiconControls;
  readonly onOrder: (order: HabbiconOrder) => void;
}

const HUB_RULES: WindowRules = { size: [560, 570], place: 'center' };

const HabbiconHub = (props: HabbiconHubProps) => {
  const readText = useWindowTexts();
  const choice = createPopupChoice(props.book.findTitle);
  const [tab, setTab] = createSignal<TrayName>();
  const orderHabbicon = (habbiconId: number): void => {
    const order = props.book.findOrder(habbiconId);
    if (order) props.onOrder(order);
    choice.dismiss();
  };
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
            <HabbiconAlbum book={props.book} choice={choice} controls={props.controls} onOrder={props.onOrder} />
          }
        >
          {(shown) => <HabbiconTray shown={shown} book={props.book} choice={choice} />}
        </Show>
      </div>
      <Show when={choice.chosen()} keyed>
        {({ habbiconId, place }) => (
          <Show when={props.book.findHabbicon(habbiconId)}>
            {(habbicon) => (
              <HabbiconPopup
                habbicon={habbicon()}
                title={props.book.findTitle(habbiconId)}
                place={place}
                controls={props.controls}
                onBuy={() => orderHabbicon(habbiconId)}
                onClose={() => choice.dismissOnly(habbiconId)}
              />
            )}
          </Show>
        )}
      </Show>
    </div>
  );
};

export const HabbiconPanel = (props: HabbiconPanelProps) => {
  loadPanelArt('habbicons', 'people');
  const readText = useWindowTexts();
  const { commands, newThings } = props.controls;
  const book = createHabbiconBook(props.controls);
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
