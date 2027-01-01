import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { RecyclerCard } from './recycler-card.tsx';

export const RecyclerBoxPanel = (props: LivePanelProps) => {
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
