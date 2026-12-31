export type Layer = HTMLImageElement | HTMLCanvasElement;
export type PictureArt = ReadonlyMap<string, Layer>;
export type Blending = 'source-over' | 'destination-in' | 'multiply' | 'lighter' | 'difference';

export interface Strip {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly start: number;
  readonly end: number;
  readonly isTiled?: boolean;
}

interface LayerSize {
  readonly width: number;
  readonly height: number;
}

export const paintLayer = (
  { height, width }: LayerSize,
  paint: (context: CanvasRenderingContext2D) => void,
  canvas = document.createElement('canvas'),
): HTMLCanvasElement => {
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return canvas;
  context.imageSmoothingEnabled = false;
  paint(context);
  return canvas;
};

export const drawBlended = (context: CanvasRenderingContext2D, blending: Blending, draw: () => void): void => {
  context.globalCompositeOperation = blending;
  draw();
  context.globalCompositeOperation = 'source-over';
};

export const drawStrip = (context: CanvasRenderingContext2D, layer: Layer | undefined, strip: Strip): void => {
  if (!layer) return;
  const { end, isTiled, start, width, x, y } = strip;
  const { height } = layer;
  const pieceWidth = layer.width - start - end;
  const middleWidth = width - start - end;
  const step = isTiled ? pieceWidth : middleWidth;
  if (start > 0) context.drawImage(layer, 0, 0, start, height, x, y, start, height);
  for (let left = 0; left < middleWidth; left += step) {
    const drawnWidth = Math.min(step, middleWidth - left);
    const sourceWidth = isTiled ? drawnWidth : pieceWidth;
    context.drawImage(layer, start, 0, sourceWidth, height, x + start + left, y, drawnWidth, height);
  }
  if (end > 0) context.drawImage(layer, layer.width - end, 0, end, height, x + width - end, y, end, height);
};

const CHANNELS = 4;
const BRIGHTEST = 255;

export const tintLayer = (layer: Layer, color: string): HTMLCanvasElement =>
  paintLayer(layer, (context) => {
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [red = 0, green = 0, blue = 0] = context.getImageData(0, 0, 1, 1).data;
    const tint = [red, green, blue, BRIGHTEST];
    context.clearRect(0, 0, 1, 1);
    context.drawImage(layer, 0, 0);
    const image = context.getImageData(0, 0, layer.width, layer.height);
    image.data.set(image.data.map((value, position) => (value * (tint[position % CHANNELS] ?? 0)) / BRIGHTEST));
    context.putImageData(image, 0, 0);
  });
