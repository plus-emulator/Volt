import { type CameraPhoto, isRoomOwner, MOST_SHOTS, PHOTO_SIZE, type Room, ROOM_PICTURE_SIZE } from '@volt/world';
import { createSignal, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { CameraControls } from '../camera-controls.ts';
import { followSource } from '../follow-source.ts';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import styles from './camera-panel.module.css';
import { followCameraNotice } from './follow-camera-notice.ts';
import { SavedRoomPicture } from './saved-room-picture.tsx';
import { ShotRoll } from './shot-roll.tsx';

interface AimPageProps {
  readonly controls: CameraControls;
  readonly room: Room;
  readonly onChooseShot: (shot: CameraPhoto) => void;
}

type Purpose = 'photo' | 'roomPicture';

const PURPOSES: readonly SelectOption<Purpose>[] = [
  { value: 'photo', title: 'Photo' },
  { value: 'roomPicture', title: 'Picture of this room' },
];

export const AimPage = (props: AimPageProps) => {
  const { camera, viewfinder } = props.controls;
  let frame: HTMLElement | undefined;
  const [purpose, setPurpose] = createSignal<Purpose>('photo');
  const isOwner = followSource(props.room, isRoomOwner);
  const isBusy = followSource(camera, ({ awaitedRequest }) => awaitedRequest !== undefined);
  const isBlocked = followSource(camera, (source) => source.isBlocked);
  const shots = followSource(camera, (source) => source.shots);
  const notice = followCameraNotice(camera);
  const isPhoto = () => purpose() === 'photo' || !isOwner();
  const task = () => (isPhoto() ? 'Take photo' : 'Save picture');
  const isFull = () => isPhoto() && shots().length >= MOST_SHOTS;
  const describeState = (): string => {
    if (isPhoto() && isBlocked()) return 'Nobody can take photos in this room.';
    return isFull() ? 'Your camera is full. Choose a photo and delete it to take another one.' : notice();
  };
  const canCapture = () => !(isBusy() || isFull() || (isPhoto() && isBlocked()));
  const frameSize = () => `${(isPhoto() ? PHOTO_SIZE : ROOM_PICTURE_SIZE) * viewfinder.pixelSize()}px`;
  const capture = (): void => {
    if (!frame) return;
    if (isPhoto()) viewfinder.takeShot(frame);
    else viewfinder.saveRoomPicture(frame);
  };
  onSettled(() => {
    if (frame) viewfinder.open(frame);
  });
  return (
    <div class={styles['aim']}>
      <Show when={isOwner()}>
        <TabBar tabs={PURPOSES} chosen={purpose()} onChoose={setPurpose} />
      </Show>
      <div
        ref={(element) => {
          frame = element;
        }}
        class={[styles['frame'], isPhoto() && styles['photo']]}
        style={{ 'inline-size': frameSize(), 'block-size': frameSize() }}
      />
      <output>{describeState()}</output>
      <button class={styles['shutter']} type="button" title={task()} disabled={!canCapture()} onClick={capture}>
        <ArtIcon name="shutter" title={task()} />
      </button>
      <Show when={isPhoto()} fallback={<SavedRoomPicture camera={camera} roomId={props.room.visit.roomId} />}>
        <ShotRoll shots={shots()} onChoose={props.onChooseShot} />
      </Show>
    </div>
  );
};
