const CHANNEL_COUNT = 4;
const FULL_ALPHA = 255;

export const openCanvas = (width: number, height: number): OffscreenCanvasRenderingContext2D => {
  const context = new OffscreenCanvas(width, height).getContext('2d');
  if (!context) throw new Error('This browser cannot draw pictures');
  return context;
};

export const hardenEdges = ({ data: channels, height, width }: ImageData): ImageData =>
  new ImageData(
    channels.map((channel, index) => {
      if (index % CHANNEL_COUNT !== CHANNEL_COUNT - 1) return channel;
      return channel > FULL_ALPHA / 2 ? FULL_ALPHA : 0;
    }),
    width,
    height,
  );

export const cropPicture = (picture: ImageData): ImageData => {
  const { data: channels, height, width } = picture;
  const isSolid = (x: number, y: number): boolean =>
    channels[(y * width + x) * CHANNEL_COUNT + CHANNEL_COUNT - 1] !== 0;
  const columns = [...Array(width).keys()];
  const rows = [...Array(height).keys()];
  const filledColumns = columns.filter((x) => rows.some((y) => isSolid(x, y)));
  const filledRows = rows.filter((y) => columns.some((x) => isSolid(x, y)));
  const [left = 0] = filledColumns;
  const [top = 0] = filledRows;
  const context = openCanvas(width, height);
  context.putImageData(picture, 0, 0);
  return context.getImageData(
    left,
    top,
    (filledColumns.at(-1) ?? width - 1) - left + 1,
    (filledRows.at(-1) ?? height - 1) - top + 1,
  );
};

export const halvePicture = (picture: ImageData): ImageData => {
  const whole = openCanvas(picture.width, picture.height);
  whole.putImageData(picture, 0, 0);
  const half = openCanvas(Math.ceil(picture.width / 2), Math.ceil(picture.height / 2));
  const { height, width } = half.canvas;
  half.drawImage(whole.canvas, 0, 0, width, height);
  return hardenEdges(half.getImageData(0, 0, width, height));
};
