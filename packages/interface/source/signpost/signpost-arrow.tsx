import { createSignal, onSettled } from 'solid-js';
import type { LandmarkSide } from '../follow-landmark.ts';
import styles from './signpost.module.css';

interface SignpostArrowProps {
  readonly side: LandmarkSide;
}

export const SignpostArrow = (props: SignpostArrowProps) => {
  const [arrow, setArrow] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  onSettled(() => arrow()?.showPopover());
  return <span ref={setArrow} class={styles['arrow']} data-side={props.side} popover="manual" aria-hidden="true" />;
};
