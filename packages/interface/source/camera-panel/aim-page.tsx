import { type CameraPhoto, MOST_SHOTS, PHOTO_SIZE } from '@volt/world';
import { onSettled } from 'solid-js';
import type { CameraControls } from '../camera-controls.ts';
import { followSource } from '../follow-source.ts';
import { CameraBody } from './camera-body.tsx';
import styles from './camera-panel.module.css';
import { followCameraNotice } from './follow-camera-notice.ts';
import { ShotRoll } from './shot-roll.tsx';

interface AimPageProps {
  readonly controls: CameraControls;
  readonly onChooseShot: (shot: CameraPhoto) => void;
}

export const AimPage = (props: AimPageProps) => {
  const { camera, viewfinder } = props.controls;
  let frame: HTMLElement | undefined;
  const isBusy = followSource(camera, ({ awaitedRequest }) => awaitedRequest !== undefined);
  const isBlocked = followSource(camera, (source) => source.isBlocked);
  const shots = followSource(camera, (source) => source.shots);
  const notice = followCameraNotice(camera);
  const isFull = () => shots().length >= MOST_SHOTS;
  const describeState = (): string => {
    if (isBlocked()) return 'Nobody can take photos in this room.';
    return isFull() ? 'Your camera is full. Choose a photo and delete it to take another one.' : notice();
  };
  const canCapture = () => !(isBusy() || isFull() || isBlocked());
  const frameSize = () => `${PHOTO_SIZE * viewfinder.pixelSize()}px`;
  const capture = (): void => {
    if (frame) viewfinder.takeShot(frame);
  };
  onSettled(() => {
    if (frame) viewfinder.open(frame);
  });
  return (
    <div class={styles['aim']} style={{ '--pixel-size': viewfinder.pixelSize() }}>
      <CameraBody
        canCapture={canCapture()}
        frameSize={frameSize()}
        onFrame={(element) => {
          frame = element;
        }}
        onCapture={capture}
      />
      <div class={styles['strip']}>
        <ShotRoll shots={shots()} onChoose={props.onChooseShot} />
      </div>
      <output class={styles['state']}>{describeState()}</output>
    </div>
  );
};
