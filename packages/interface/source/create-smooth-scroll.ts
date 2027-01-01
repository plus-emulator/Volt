interface Distance {
  readonly left?: number;
  readonly top?: number;
}

export const WHEEL_PIXELS_PER_LINE = 40;

const fit = (place: number, range: number): number => Math.max(0, Math.min(place, range));

export const createSmoothScroll = () => {
  let goal: Required<Distance> | undefined;
  return {
    scroll: (field: HTMLElement, { left = 0, top = 0 }: Distance): void => {
      const from = goal ?? { left: field.scrollLeft, top: field.scrollTop };
      goal = {
        left: fit(from.left + left, field.scrollWidth - field.clientWidth),
        top: fit(from.top + top, field.scrollHeight - field.clientHeight),
      };
      field.scrollTo({ ...goal, behavior: 'smooth' });
    },
    rest: (): void => {
      goal = undefined;
    },
  };
};
