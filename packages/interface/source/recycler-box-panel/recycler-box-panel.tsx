import { followFurniture } from '../follow-furniture.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { RecyclerCard } from './recycler-card.tsx';

export const RecyclerBoxPanel = (
  props: FurniturePanelProps<'building' | 'contents' | 'locateImage' | 'player' | 'room'>,
) => {
  const furniture = followFurniture(props);
  const isOwn = () => furniture().ownerId === props.controls.player.details?.id;
  return (
    <RecyclerCard
      boxTypeId={furniture().typeId}
      date={furniture().state}
      controls={props.controls}
      onOpen={
        isOwn()
          ? () => props.controls.contents.openGift(props.furnitureId, { recyclerBoxTypeId: furniture().typeId })
          : undefined
      }
      onClose={props.onClose}
    />
  );
};
