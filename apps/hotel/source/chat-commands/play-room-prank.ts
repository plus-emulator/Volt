const PRANK_MILLISECONDS = 5000;
const SHAKES = 60;
const LARGEST_SHAKE = 8;
const LARGEST_SWING = 8;

const pickShift = (): string => `${Math.round((Math.random() * 2 - 1) * LARGEST_SHAKE)}px`;

export const shakeRoom = (element: Element): void => {
  const places = Array.from({ length: SHAKES }, () => ({ translate: `${pickShift()} ${pickShift()}` }));
  element.animate([{ translate: 'none' }, ...places, { translate: 'none' }], PRANK_MILLISECONDS);
};

export const swingRoom = (element: Element): void => {
  const angles = [0, LARGEST_SWING, 0, -LARGEST_SWING, 0, LARGEST_SWING, 0, -LARGEST_SWING, 0];
  element.animate(
    angles.map((angle) => ({ rotate: `${angle}deg` })),
    { duration: PRANK_MILLISECONDS, easing: 'ease-in-out' },
  );
};
