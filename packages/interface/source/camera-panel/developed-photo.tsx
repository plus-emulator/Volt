import { createEffect } from 'solid-js';
import { developPhoto, type PhotoLook } from './develop-photo.ts';

interface DevelopedPhotoProps extends PhotoLook {
  readonly size: number;
}

export const DevelopedPhoto = (props: DevelopedPhotoProps) => {
  let canvas: HTMLCanvasElement | undefined;
  createEffect(
    (): PhotoLook => ({ photo: props.photo, layers: props.layers, isZoomed: props.isZoomed }),
    (look) => {
      if (canvas) developPhoto(canvas, look);
    },
  );
  return (
    <canvas
      ref={(element) => {
        canvas = element;
      }}
      width={props.size}
      height={props.size}
    />
  );
};
