import type { Photo } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import styles from './photo-bin.module.css';

interface PhotoFlagProps {
  readonly controls: Pick<HotelControls, 'room' | 'safety'>;
  readonly photo: Photo;
  readonly furnitureId: number;
  readonly hasBin: boolean;
}

export const PhotoFlag = (props: PhotoFlagProps) => {
  const report = (): void => {
    const { room, safety } = props.controls;
    safety.reportWindow.open({
      kind: 'photo',
      accountId: props.photo.takenById,
      name: props.photo.takenBy,
      furnitureId: props.furnitureId,
      roomId: room.visit.roomId,
      state: room.wallFurniture.get(props.furnitureId)?.state ?? '',
    });
  };
  return (
    <span class={styles['bin']} data-has-neighbour={props.hasBin ? '' : undefined}>
      <PushButton label="Report this photo" onPress={report}>
        <ArtIcon name="photo-flag" title="" />
      </PushButton>
    </span>
  );
};
