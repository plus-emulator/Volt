import { isRoomOwner, type Photo, readPhoto, type Room } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PhotoBin } from './photo-bin.tsx';
import { PhotoFlag } from './photo-flag.tsx';
import styles from './photo-panel.module.css';

interface PhotoSize {
  readonly width: number;
  readonly height: number;
}

interface PhotoPictureProps {
  readonly photo: Photo | undefined;
  readonly size: PhotoSize;
  readonly onSize: (size: PhotoSize) => void;
}

interface PhotoSignatureProps {
  readonly photo: Photo;
  readonly onOpenProfile: (accountId: number) => void;
}

const FIRST_SIZE: PhotoSize = { width: 320, height: 320 };
const PHOTO_RULES: WindowRules = { place: 'center', dragArea: 'window' };

const writeDate = (date: Date): string => [date.getDate(), date.getMonth() + 1, date.getFullYear()].join('-');

const findPhotoIds = ({ wallFurniture }: Room, furnitureId: number): IteratorObject<number> => {
  const typeId = wallFurniture.get(furnitureId)?.typeId;
  return wallFurniture
    .values()
    .filter((furniture) => furniture.typeId === typeId)
    .map(({ id }) => id);
};

const PhotoPicture = (props: PhotoPictureProps) => {
  const [isShown, setIsShown] = createSignal(false);
  return (
    <span
      class={styles['picture']}
      style={isShown() ? {} : { 'inline-size': `${props.size.width}px`, 'block-size': `${props.size.height}px` }}
    >
      <Show when={props.photo}>
        {(photo) => (
          <img
            src={photo().path}
            alt={`Taken by ${photo().takenBy}`}
            hidden={!isShown()}
            draggable={false}
            onLoad={({ currentTarget }) => {
              setIsShown(true);
              props.onSize({ width: currentTarget.naturalWidth, height: currentTarget.naturalHeight });
            }}
          />
        )}
      </Show>
    </span>
  );
};

const PhotoSignature = (props: PhotoSignatureProps) => (
  <>
    <span class={styles['date']}>{props.photo.takenAt && writeDate(props.photo.takenAt)}</span>
    <Show when={props.photo.takenById > 0} fallback={<span class={styles['taker']}>{props.photo.takenBy}</span>}>
      <button class={styles['taker']} type="button" onClick={() => props.onOpenProfile(props.photo.takenById)}>
        {props.photo.takenBy}
      </button>
    </Show>
  </>
);

export const PhotoPanel = (props: FurniturePanelProps<'contents' | 'profile' | 'room' | 'safety'>) => {
  loadPanelArt('photo');
  const { contents, profile, room } = props.controls;
  const canRemove = followSource(room, isRoomOwner);
  const [shownId, setShownId] = createSignal(() => props.furnitureId);
  const state = followSource(room, ({ wallFurniture }) => wallFurniture.get(shownId())?.state ?? '');
  const photo = createMemo(() => ({ picture: readPhoto(state()) }));
  const [size, setSize] = createSignal(FIRST_SIZE);
  const hasOthers = followSource(room, (source) => findPhotoIds(source, shownId()).some((id) => id !== shownId()));
  const turn = (step: number): void => {
    const ids = [...findPhotoIds(room, shownId())];
    const nextId = ids.at((ids.indexOf(shownId()) + step) % ids.length);
    if (nextId !== undefined) setShownId(nextId);
  };
  const remove = (): void => {
    contents.commands.removeNote(shownId());
    props.onClose();
  };
  return (
    <Panel title="Photo" art="photo" rules={PHOTO_RULES} onClose={props.onClose}>
      <div class={styles['viewer']}>
        <Show when={photo()} keyed>
          {({ picture }) => <PhotoPicture photo={picture} size={size()} onSize={setSize} />}
        </Show>
        <Show when={photo().picture} keyed>
          {(shown) => (
            <>
              <PhotoSignature photo={shown} onOpenProfile={profile.commands.open} />
              <PhotoFlag controls={props.controls} photo={shown} furnitureId={shownId()} hasBin={canRemove()} />
            </>
          )}
        </Show>
        <Show when={canRemove()}>
          <PhotoBin onRemove={remove} />
        </Show>
        <Show when={hasOthers()}>
          <button class={styles['previous']} type="button" onClick={() => turn(-1)}>
            <ArtIcon name="photo-next" title="Previous photo" />
          </button>
          <button class={styles['next']} type="button" onClick={() => turn(1)}>
            <ArtIcon name="photo-next" title="Next photo" />
          </button>
        </Show>
      </div>
    </Panel>
  );
};
