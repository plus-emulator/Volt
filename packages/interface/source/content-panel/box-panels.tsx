import type { OpenedGiftContent } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { GiftPanel } from '../gift-panel/gift-panel.tsx';
import { MysteryBoxPanel } from '../mystery-box-panel/mystery-box-panel.tsx';
import { MysteryPrizePanel } from '../mystery-prize-panel/mystery-prize-panel.tsx';
import { OpenedGiftPanel } from '../opened-gift-panel/opened-gift-panel.tsx';
import { RecyclerCard } from '../recycler-box-panel/recycler-card.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { createContentFinder, type PanelContent } from './create-content-finder.ts';

interface BoxPanelsProps {
  readonly content: PanelContent;
  readonly controls: Pick<
    HotelControls,
    'building' | 'catalogue' | 'contents' | 'locateImage' | 'openPanel' | 'player' | 'purse' | 'room' | 'selection'
  >;
}

const STAR_PATH = 'Quests/ach_receive_star.png';

interface OpenedGiftProps {
  readonly gift: OpenedGiftContent;
  readonly controls: Pick<HotelControls, 'building' | 'contents' | 'locateImage' | 'selection'>;
  readonly onGiveBack: (senderName: string) => void;
}

const OpenedGift = (props: OpenedGiftProps) => {
  const { building, contents, selection } = props.controls;
  return (
    <Show
      when={props.gift.recyclerBoxTypeId}
      fallback={
        <OpenedGiftPanel
          gift={props.gift}
          building={building}
          selection={selection}
          onGiveBack={props.onGiveBack}
          onClose={contents.close}
        />
      }
    >
      {(boxTypeId) => (
        <RecyclerCard
          boxTypeId={boxTypeId()}
          prize={props.gift.product}
          controls={props.controls}
          onClose={contents.close}
        />
      )}
    </Show>
  );
};

export const BoxPanels = (props: BoxPanelsProps) => {
  const { building, contents, locateImage, player, purse, room } = props.controls;
  const { close } = contents;
  const giveBack = (senderName: string): void => {
    props.controls.catalogue.gifts.setRecipientName(senderName);
    props.controls.openPanel('catalogue');
  };
  const find = createContentFinder(() => props.content);
  return (
    <Switch>
      <Match when={find('gift')}>
        {(gift) => <GiftPanel gift={gift()} controls={contents} onGiveBack={giveBack} />}
      </Match>
      <Match when={find('openedGift')}>
        {(gift) => <OpenedGift gift={gift()} controls={props.controls} onGiveBack={giveBack} />}
      </Match>
      <Match when={find('mysteryBox')}>
        {(box) => (
          <MysteryBoxPanel
            isOwn={room.floorFurniture.get(box().furnitureId)?.ownerId === player.details?.id}
            keys={purse.mysteryKeys}
            starUrl={locateImage(STAR_PATH)}
            onRelease={contents.commands.releaseMysteryBox}
          />
        )}
      </Match>
      <Match when={find('mysteryPrize')}>
        {(prize) => (
          <MysteryPrizePanel
            product={prize().product}
            starUrl={locateImage(STAR_PATH)}
            loadFurniturePainter={building.loadFurniturePainter}
            onClose={close}
          />
        )}
      </Match>
    </Switch>
  );
};
