import { createMemo, createSignal, type Element as SolidElement, onSettled, untrack } from 'solid-js';
import { claimHighestLayer, raiseLayer } from '../panel/layers.ts';
import styles from './notice-place.module.css';

type Departure = 'faded' | 'swiped';

const IS_TOUCH = matchMedia('(pointer: coarse)').matches;

export interface NoticePlaceProps {
  readonly isCrowdedOut: boolean;
  readonly onFade: () => void;
}

interface TimedPlaceProps extends NoticePlaceProps {
  readonly shownMilliseconds: number | undefined;
  readonly children: (leave: (departure: Departure) => void) => SolidElement;
}

export const NoticePlace = (props: TimedPlaceProps) => {
  const [layer, setLayer] = createSignal(claimHighestLayer());
  const [dismissal, setDismissal] = createSignal<Departure>();
  const [isTimeUp, setIsTimeUp] = createSignal(false);
  const [isHovered, setIsHovered] = createSignal(false);
  const departure = createMemo<Departure | undefined>(
    (begun) => begun ?? dismissal() ?? (props.isCrowdedOut || (isTimeUp() && !isHovered()) ? 'faded' : undefined),
  );
  onSettled(() => {
    const shownMilliseconds = untrack(() => props.shownMilliseconds);
    if (shownMilliseconds === undefined) return undefined;
    const timer = setTimeout(() => setIsTimeUp(true), shownMilliseconds);
    return () => clearTimeout(timer);
  });
  return (
    <output class={styles['place']} data-departure={departure()} style={{ 'z-index': IS_TOUCH ? undefined : layer() }}>
      <span
        class={styles['slot']}
        onPointerDown={() => setLayer(raiseLayer)}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        onAnimationEnd={() => props.onFade()}
      >
        {props.children(setDismissal)}
      </span>
    </output>
  );
};
