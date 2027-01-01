import type { FloorFurniture, FurnitureReference, WallFurniture } from '@volt/world';
import type { HotelControls } from '../hotel-controls.ts';
import type { ScreenPoint } from '../room-view.ts';
import { flyToToolbar } from './fly-to-toolbar.ts';

interface PickUp {
  readonly removed: FloorFurniture | WallFurniture;
  readonly furniture: FurnitureReference;
  readonly wallPlace: ScreenPoint | undefined;
}

type FlightControls = Pick<HotelControls, 'building' | 'view'>;

const MOST_FLIGHTS = 8;
const GROUNDED_CLASS = /post.it|external_image_wallitem/;

let flightCount = 0;

const locate = ({ view }: FlightControls, { removed, wallPlace }: PickUp): ScreenPoint | undefined => {
  if (!('position' in removed)) return wallPlace;
  const shift = view.roomShift();
  const { x, y } = view.locatePosition(removed.position);
  return { x: shift.x + x, y: shift.y + y };
};

const fly = async ({ building }: FlightControls, { furniture, removed }: PickUp, start: ScreenPoint): Promise<void> => {
  const owned = { ...removed, kind: furniture.kind };
  const [className, describe] = await Promise.all([building.loadClassName(owned), building.loadDescriber()]);
  if (GROUNDED_CLASS.test(className)) return;
  const icon = new Image();
  icon.src = describe(owned).iconUrl;
  await icon.decode();
  await flyToToolbar(icon, start, 'inventory');
};

export const flyPickedUp = async (controls: FlightControls, pickUp: PickUp): Promise<void> => {
  if (flightCount >= MOST_FLIGHTS) return;
  const start = locate(controls, pickUp);
  if (!start) return;
  flightCount += 1;
  try {
    await fly(controls, pickUp, start);
  } finally {
    flightCount -= 1;
  }
};
