import { createMemo, type Element as SolidElement, Loading, Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import type { HotelControls } from '../hotel-controls.ts';

interface ShopCommandProps {
  readonly className: string;
  readonly controls: Pick<HotelControls, 'building' | 'contents' | 'links'>;
  readonly children: SolidElement;
}

export const ShopCommand = (props: ShopCommandProps) => {
  const { building, contents, links } = props.controls;
  const finder = createMemo(() => contents.loadFurnitureFinder());
  const offerId = createMemo(() => {
    const furniture = finder()(props.className);
    return furniture && building.loadShopOffer({ kind: 'floor', typeId: furniture.typeId });
  });
  return (
    <Loading>
      <Show when={offerId()}>
        {(id) => (
          <MenuCommand onPress={() => links.follow(`catalog/open/offerId/${id()}`)}>{props.children}</MenuCommand>
        )}
      </Show>
    </Loading>
  );
};
