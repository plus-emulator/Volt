import { createMemo, type Element as SolidElement, Loading, Show } from 'solid-js';
import { paintCanvas } from '../paint-canvas.ts';

interface PaintedImageProps {
  readonly fallback?: SolidElement;
  readonly image: ImageData | undefined;
}

interface LoadedImageProps<Source> extends Pick<PaintedImageProps, 'fallback'> {
  readonly source: Source;
  readonly load: (source: Source) => Promise<ImageData | undefined>;
}

export const PaintedImage = (props: PaintedImageProps) => (
  <Show when={props.image} fallback={props.fallback} keyed>
    {(shown) => <canvas ref={(canvas) => paintCanvas(canvas, shown)} />}
  </Show>
);

export const LoadedImage = <Source,>(props: LoadedImageProps<Source>) => {
  const source = createMemo(() => props.source);
  const image = createMemo(() => props.load(source()));
  return (
    <Loading on={source()}>
      <PaintedImage image={image()} fallback={props.fallback} />
    </Loading>
  );
};
