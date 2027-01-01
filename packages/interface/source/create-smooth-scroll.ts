interface Place {
  readonly left: number;
  readonly top: number;
}

export type Distance = Partial<Place>;

interface Glide {
  readonly goal: Place;
  readonly end: Place;
}

export const WHEEL_PIXELS_PER_LINE = 40;
const MILLISECONDS_UNTIL_REST = 150;

const fit = (place: number, range: number): number => Math.max(0, Math.min(place, range));

const startGlide = (field: HTMLElement): Glide => ({
  goal: { left: field.scrollLeft, top: field.scrollTop },
  end: { left: field.scrollWidth - field.clientWidth, top: field.scrollHeight - field.clientHeight },
});

export const createSmoothScroll = () => {
  let glide: Glide | undefined;
  let movedAt = 0;
  const followMove = (): void => {
    movedAt = performance.now();
  };
  return {
    scroll: (field: HTMLElement, { left = 0, top = 0 }: Distance): void => {
      const hasRested = performance.now() - movedAt > MILLISECONDS_UNTIL_REST;
      const { end, goal: from } = glide && !hasRested ? glide : startGlide(field);
      const goal = { left: fit(from.left + left, end.left), top: fit(from.top + top, end.top) };
      glide = { goal, end };
      followMove();
      field.scrollTo({ ...goal, behavior: 'smooth' });
    },
    followMove,
    rest: (): void => {
      glide = undefined;
    },
  };
};
