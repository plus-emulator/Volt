import { createMemo, Loading, Show } from 'solid-js';
import { paintCanvas } from '../paint-canvas.ts';

interface PaintedImageProps {
  readonly image: ImageData | undefined;
}

interface LoadedImageProps<Source> {
  readonly source: Source;
  readonly load: (source: Source) => Promise<ImageData | undefined>;
}

export const PaintedImage = (props: PaintedImageProps) => (
  <Show when={props.image} keyed>
    {(shown) => <canvas ref={(canvas) => paintCanvas(canvas, shown)} />}
  </Show>
);

export const LoadedImage = <Source,>(props: LoadedImageProps<Source>) => {
  const source = createMemo(() => props.source);
  const image = createMemo(() => props.load(source()));
  return (
    <Loading on={source()}>
      <PaintedImage image={image()} />
    </Loading>
  );
};
