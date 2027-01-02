import { type Accessor, createSignal, onSettled } from 'solid-js';
import { type Landmark, locateLandmark } from './landmarks.ts';

export type LandmarkSide = 'above' | 'under';

interface LandmarkFollower {
  readonly anchorName: `--${string}`;
  readonly onFound: (button: HTMLElement) => void;
  readonly onMissing: () => void;
}

const markAnchor = (element: HTMLElement, name: string): (() => void) => {
  const ownName = element.style.getPropertyValue('anchor-name');
  element.style.setProperty('anchor-name', ownName ? `${ownName}, ${name}` : name);
  return () => element.style.setProperty('anchor-name', ownName);
};

const findSide = ({ boundingClientRect, isIntersecting }: IntersectionObserverEntry): LandmarkSide | undefined => {
  if (!isIntersecting) return undefined;
  return boundingClientRect.top < window.innerHeight / 2 ? 'under' : 'above';
};

export const followLandmark = (
  landmark: () => Landmark,
  { anchorName, onFound, onMissing }: LandmarkFollower,
): Accessor<LandmarkSide | undefined> => {
  const [side, setSide] = createSignal<LandmarkSide>();
  onSettled(() => {
    const button = locateLandmark(landmark());
    if (!button) {
      onMissing();
      return undefined;
    }
    const unmark = markAnchor(button, anchorName);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setSide(findSide(entry));
    });
    observer.observe(button);
    onFound(button);
    return () => {
      observer.disconnect();
      unmark();
    };
  });
  return side;
};
