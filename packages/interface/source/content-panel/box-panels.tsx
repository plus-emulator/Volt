import type { FurnitureContent } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { GiftPanel } from '../gift-panel/gift-panel.tsx';
import { MysteryBoxPanel } from '../mystery-box-panel/mystery-box-panel.tsx';
import { MysteryPrizePanel } from '../mystery-prize-panel/mystery-prize-panel.tsx';
import { OpenedGiftPanel } from '../opened-gift-panel/opened-gift-panel.tsx';
import type { RoomControls } from '../room-controls.ts';
import { findContent } from './find-content.ts';

interface BoxPanelsProps {
  readonly content: FurnitureContent;
  readonly controls: RoomControls;
}

const STAR_PATH = 'Quests/ach_receive_star.png';

export const BoxPanels = (props: BoxPanelsProps) => {
  const { building, contents, player, room } = props.controls;
  const { close } = contents.contents;
  const find = <Kind extends FurnitureContent['kind']>(kind: Kind) => findContent(props.content, kind);
  return (
    <Switch>
      <Match when={find('gift')}>{(gift) => <GiftPanel gift={gift()} controls={contents} />}</Match>
      <Match when={find('openedGift')}>
        {(gift) => <OpenedGiftPanel gift={gift()} building={building} onGiveBack={contents.giveBack} onClose={close} />}
      </Match>
      <Match when={find('mysteryBox')}>
        {(box) => (
          <MysteryBoxPanel
            isOwn={room.floorFurniture.get(box().furnitureId)?.ownerId === player.details?.id}
            keys={contents.readMysteryKeys()}
            starUrl={contents.locateImage(STAR_PATH)}
            onRelease={contents.releaseMysteryBox}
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
