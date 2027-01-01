import { OpenConversationsButton } from '../friend-bar/open-conversations-button.tsx';
import { followReadyCount } from '../follow-ready-count.ts';
import { followSource } from '../follow-source.ts';
import { PhoneBar } from '../toolbar/phone-bar.tsx';
import { FriendsButton } from './friends-button.tsx';
import type { HotelToolbarProps } from './hotel-toolbar.tsx';
import { InventoryButton } from './inventory-button.tsx';
import { MovedButtons } from './moved-buttons.tsx';
import { OwnMenu } from './own-menu.tsx';
import { PanelButton } from './panel-button.tsx';

export const PhoneToolbar = (props: HotelToolbarProps) => {
  const isInRoom = () => props.visit.phase === 'inside';
  const readyCount = followReadyCount(props.controls.progress.progress);
  const contributed = followSource(props.controls.contributions.toolbarButtons, ({ entries }) => entries);
  const movedCount = () =>
    contributed()
      .filter(({ isVisible }) => isVisible())
      .reduce((total, { count }) => total + count(), isInRoom() ? readyCount() : 0);
  return (
    <PhoneBar>
      <PanelButton name="navigator" iconAt={[0, 5]} titleKey="toolbar.icon.label.navigator" toggles={props} />
      <PanelButton
        name="catalogue"
        iconAt={[4, 1]}
        titleKey="toolbar.icon.label.catalogue"
        isWaiting={props.isShopWaiting}
        toggles={props}
      />
      <InventoryButton {...props} />
      <OwnMenu {...props} isInRoom={isInRoom()} movedCount={movedCount()}>
        <MovedButtons {...props} />
      </OwnMenu>
      <FriendsButton {...props} />
      <OpenConversationsButton controls={props.controls.friends} />
    </PhoneBar>
  );
};
