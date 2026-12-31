import { isRoomOwner, type Photo, readPhoto, type Room } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PhotoBin } from './photo-bin.tsx';
import styles from './photo-panel.module.css';

const PHOTO_RULES: WindowRules = { place: 'center', dragArea: 'window' };

const writeDate = (date: Date): string => [date.getDate(), date.getMonth() + 1, date.getFullYear()].join('-');

const findPhotoIds = ({ wallFurniture }: Room, furnitureId: number): IteratorObject<number> => {
  const typeId = wallFurniture.get(furnitureId)?.typeId;
  return wallFurniture
    .values()
    .filter((furniture) => furniture.typeId === typeId)
    .map(({ id }) => id);
};

const PhotoPicture = (props: { readonly photo: Photo }) => {
  const [isMissing, setIsMissing] = createSignal(false);
  return (
    <Show when={!isMissing()} fallback={<p class={styles['message']}>The hotel no longer has this picture.</p>}>
      <img
        class={styles['picture']}
        src={props.photo.path}
        alt={`Taken by ${props.photo.takenBy}`}
        draggable={false}
        onError={() => setIsMissing(true)}
      />
    </Show>
  );
};

export const PhotoPanel = (props: LivePanelProps) => {
  loadPanelArt('photo');
  const { contents, profile, room } = props.controls;
  const canRemove = followSource(room, isRoomOwner);
  const [shownId, setShownId] = createSignal(() => props.furnitureId);
  const state = followSource(room, ({ wallFurniture }) => wallFurniture.get(shownId())?.state ?? '');
  const photo = createMemo(() => readPhoto(state()));
  const hasOthers = followSource(room, (source) => findPhotoIds(source, shownId()).some((id) => id !== shownId()));
  const turn = (step: number): void => {
    const ids = [...findPhotoIds(room, shownId())];
    const nextId = ids.at((ids.indexOf(shownId()) + step) % ids.length);
    if (nextId !== undefined) setShownId(nextId);
  };
  const remove = (): void => {
    contents.removeNote(shownId());
    props.onClose();
  };
  return (
    <Panel title="Photo" art="photo" rules={PHOTO_RULES} onClose={props.onClose}>
      <div class={styles['viewer']}>
        <Show when={photo()} keyed fallback={<p class={styles['message']}>This photo is gone.</p>}>
          {(shown) => (
            <>
              <PhotoPicture photo={shown} />
              <span class={styles['date']}>{shown.takenAt && writeDate(shown.takenAt)}</span>
              <Show when={shown.takenById > 0} fallback={<span class={styles['taker']}>{shown.takenBy}</span>}>
                <button class={styles['taker']} type="button" onClick={() => profile.open(shown.takenById)}>
                  {shown.takenBy}
                </button>
              </Show>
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
