import type { FishPattern, FishShape } from './generated/messages.ts';
import { hardenEdges, openCanvas } from './picture-canvas.ts';

export interface FishDrawing {
  readonly shape: FishShape;
  readonly pattern: FishPattern;
  readonly colors: string;
}

interface PatternMarks {
  readonly width: number;
  readonly columnGap: number;
  readonly rowGap: number;
  readonly opacity: number;
}

const MARKS: Partial<Record<FishPattern, PatternMarks>> = {
  Stripes: { width: 2, columnGap: 4, rowGap: 1, opacity: 1 },
  Spots: { width: 1, columnGap: 5, rowGap: 2, opacity: 1 },
  Scales: { width: 1, columnGap: 3, rowGap: 2, opacity: 0.4 },
};
const BODY_SIZES: Readonly<Record<FishShape, readonly [length: number, height: number]>> = {
  Slim: [18, 8],
  Round: [15, 12],
  Long: [26, 8],
  Eel: [28, 5],
  Flat: [19, 15],
};
const TAIL = 6;
const EDGE = 2;
const SCALE = 2;
const DEFAULT_COLORS = ['#8a96a3', '#5d6874', '#dfe5ea'];
const HEX_COLOR = /^#(?:[\da-f]{3}){1,2}$/i;

const readColors = (colors: string): readonly string[] => {
  const written = colors.split(',').map((color) => color.trim());
  return DEFAULT_COLORS.map((fallback, index) => {
    const color = written[index] ?? '';
    return HEX_COLOR.test(color) ? color : fallback;
  });
};

const paintMarks = (context: OffscreenCanvasRenderingContext2D, marks: PatternMarks): void => {
  const { height, width } = context.canvas;
  context.globalAlpha = marks.opacity;
  for (let y = EDGE; y < height; y += marks.rowGap) {
    const shift = marks.rowGap > 1 ? y % 4 : 0;
    for (let x = TAIL + 3 + shift; x < width - TAIL; x += marks.columnGap) context.fillRect(x, y, marks.width, 1);
  }
  context.globalAlpha = 1;
};

const paintTail = (context: OffscreenCanvasRenderingContext2D, height: number): void => {
  context.beginPath();
  context.moveTo(TAIL + 3, height / 2 + EDGE);
  context.lineTo(1, EDGE);
  context.lineTo(3, height / 2 + EDGE);
  context.lineTo(1, height + EDGE);
  context.closePath();
  context.stroke();
  context.fill();
};

const paintFish = (context: OffscreenCanvasRenderingContext2D, { colors, pattern, shape }: FishDrawing): void => {
  const [length, height] = BODY_SIZES[shape];
  const [bodyColor = '', finColor = '', bellyColor = ''] = readColors(colors);
  const marks = MARKS[pattern];
  const middle = height / 2 + EDGE;
  context.lineWidth = 2;
  context.fillStyle = finColor;
  paintTail(context, height);
  context.fillStyle = bodyColor;
  context.beginPath();
  context.ellipse(TAIL + length / 2, middle, length / 2, height / 2, 0, 0, Math.PI * 2);
  context.stroke();
  context.fill();
  context.clip();
  context.fillStyle = bellyColor;
  context.fillRect(0, middle + height / 5, context.canvas.width, height);
  context.fillStyle = finColor;
  if (marks) paintMarks(context, marks);
  context.fillStyle = '#fff';
  context.fillRect(TAIL + length - 5, middle - 2, 2, 2);
  context.fillStyle = '#141418';
  context.fillRect(TAIL + length - 4, middle - 2, 1, 2);
};

export const drawFish = (drawing: FishDrawing): ImageData => {
  const [length, height] = BODY_SIZES[drawing.shape];
  const small = openCanvas(TAIL + length + EDGE, height + EDGE * 2);
  paintFish(small, drawing);
  const { canvas } = small;
  const hardened = hardenEdges(small.getImageData(0, 0, canvas.width, canvas.height));
  small.putImageData(hardened, 0, 0);
  const large = openCanvas(canvas.width * SCALE, canvas.height * SCALE);
  large.imageSmoothingEnabled = false;
  large.drawImage(canvas, 0, 0, large.canvas.width, large.canvas.height);
  return large.getImageData(0, 0, large.canvas.width, large.canvas.height);
};
