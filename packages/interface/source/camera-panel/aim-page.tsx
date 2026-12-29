import { type CameraPhoto, isRoomOwner, MOST_SHOTS, PHOTO_SIZE, type Room, ROOM_PICTURE_SIZE } from '@volt/world';
import { createSignal, onSettled, Show } from 'solid-js';
import type { CameraControls } from '../camera-controls.ts';
import { followSource } from '../follow-source.ts';
import { CameraBody, type Purpose } from './camera-body.tsx';
import styles from './camera-panel.module.css';
import { followCameraNotice } from './follow-camera-notice.ts';
import { SavedRoomPicture } from './saved-room-picture.tsx';
import { ShotRoll } from './shot-roll.tsx';

interface AimPageProps {
  readonly controls: CameraControls;
  readonly room: Room;
  readonly onChooseShot: (shot: CameraPhoto) => void;
}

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
    <div class={styles['aim']} style={{ '--pixel-size': viewfinder.pixelSize() }}>
      <CameraBody
        purpose={purpose()}
        isOwner={isOwner()}
        task={task()}
        canCapture={canCapture()}
        frameSize={frameSize()}
        onFrame={(element) => {
          frame = element;
        }}
        onCapture={capture}
        onChoosePurpose={setPurpose}
      />
      <div class={styles['strip']}>
        <Show when={isPhoto()} fallback={<SavedRoomPicture camera={camera} roomId={props.room.visit.roomId} />}>
          <ShotRoll shots={shots()} onChoose={props.onChooseShot} />
        </Show>
        <output>{describeState()}</output>
      </div>
    </div>
  );
};
