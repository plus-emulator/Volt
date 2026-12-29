import { Show } from 'solid-js';
import { paintCanvas } from '../paint-canvas.ts';

interface PaintedImageProps {
  readonly image: ImageData | undefined;
}

export const PaintedImage = (props: PaintedImageProps) => (
  <Show when={props.image} keyed>
    {(shown) => <canvas ref={(canvas) => paintCanvas(canvas, shown)} />}
  </Show>
);
