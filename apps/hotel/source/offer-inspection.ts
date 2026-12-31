import type { SelectedFurniture } from '@volt/interface';
import { type Avatar, FURNITURE_HOLDER, PLAYER_HOLDER } from '@volt/world';
import type { ControlSources } from './hotel-controls.ts';

export const offerInspection = ({ contributions, stage, world }: ControlSources): void => {
  const { preferences, wired } = world;
  const button = { id: 'wired-inspection', order: 1, title: { key: 'infostand.button.wired_inspect' } } as const;
  const inspect = (holder: number, objectId: number): void =>
    stage.links.follow(`wiredmenu/open/inspection/${holder}/${objectId}`);
  const avatarButton = { ...button, onPress: ({ roomIndex }: Avatar) => inspect(PLAYER_HOLDER, roomIndex) };
  const furnitureButton = {
    ...button,
    onPress: ({ id, kind }: SelectedFurniture) => inspect(FURNITURE_HOLDER, kind === 'wall' ? -id : id),
  };
  let removers: readonly (() => void)[] = [];
  const follow = (): void => {
    const { hasWiredInspector, hasWiredMenu } = preferences.wired;
    const isOffered = hasWiredMenu && hasWiredInspector && wired.canRead;
    if (isOffered === removers.length > 0) return;
    for (const remove of removers) remove();
    const { avatar, companion, furniture } = contributions.buttons;
    removers = isOffered ? [avatar.add(avatarButton), companion.add(avatarButton), furniture.add(furnitureButton)] : [];
  };
  preferences.subscribe(follow);
  wired.subscribe(follow);
};
