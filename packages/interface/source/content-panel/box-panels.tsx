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
  readonly controls: HotelControls;
}

const STAR_PATH = 'Quests/ach_receive_star.png';

export const BoxPanels = (props: BoxPanelsProps) => {
  const { building, contents, player, room, selection } = props.controls;
  const { close } = contents;
  const find = createContentFinder(() => props.content);
  return (
    <Switch>
      <Match when={find('gift')}>{(gift) => <GiftPanel gift={gift()} controls={contents} />}</Match>
      <Match when={find('openedGift')}>
        {(gift) => (
          <Show
            when={gift().recyclerBoxTypeId}
            fallback={
              <OpenedGiftPanel
                gift={gift()}
                building={building}
                selection={selection}
                onGiveBack={contents.giveBack}
                onClose={close}
              />
            }
          >
            {(boxTypeId) => (
              <RecyclerCard boxTypeId={boxTypeId()} prize={gift().product} controls={props.controls} onClose={close} />
            )}
          </Show>
        )}
      </Match>
      <Match when={find('mysteryBox')}>
        {(box) => (
          <MysteryBoxPanel
            isOwn={room.floorFurniture.get(box().furnitureId)?.ownerId === player.details?.id}
            keys={contents.readMysteryKeys()}
            starUrl={contents.locateImage(STAR_PATH)}
            onRelease={contents.commands.releaseMysteryBox}
          />
        )}
      </Match>
      <Match when={find('mysteryPrize')}>
        {(prize) => (
          <MysteryPrizePanel
            product={prize().product}
            starUrl={contents.locateImage(STAR_PATH)}
            loadFurniturePainter={building.loadFurniturePainter}
            onClose={close}
          />
        )}
      </Match>
    </Switch>
  );
};
