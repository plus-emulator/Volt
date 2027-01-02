import { createEffect, onSettled, untrack, useContext } from 'solid-js';
import type { RoomCopy, Viewfinder } from '../camera-controls.ts';
import { observeFit } from '../panel/observe-fit.ts';
import { PanelOffset } from '../panel/panel-offset.ts';

interface ViewfinderPictureProps {
  readonly class: string | undefined;
  readonly size: number;
  readonly viewfinder: Viewfinder;
  readonly onFrame: (frame: HTMLElement) => void;
}

export const ViewfinderPicture = (props: ViewfinderPictureProps) => {
  const offset = useContext(PanelOffset);
  let picture: HTMLCanvasElement | undefined;
  let copy: RoomCopy | undefined;
  onSettled(() => {
    if (!picture) return undefined;
    props.onFrame(picture);
    const opened = props.viewfinder.open(picture, () => untrack(offset));
    copy = opened;
    const stopObserving = observeFit(picture, opened.measureAgain);
    return () => {
      stopObserving();
      opened.stop();
    };
  });
  createEffect(offset, () => copy?.drawAgain());
  return (
    <canvas
      ref={(element) => {
        picture = element;
      }}
      class={props.class}
      width={props.size}
      height={props.size}
    />
  );
};
