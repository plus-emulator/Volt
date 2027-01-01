import { createEffect, createSignal } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { isCelebration } from '../wired-styles.ts';
import styles from './holiday-banner.module.css';

interface HolidayBannerProps {
  readonly names: HTMLElement | undefined;
}

export const HolidayBanner = (props: HolidayBannerProps) => {
  const scene = isCelebration(new Date()) ? 'city' : 'sky';
  loadPanelArt(`wired-holidays-${scene}`);
  const [nameWidth, setNameWidth] = createSignal(0);
  createEffect(
    () => props.names,
    (names) => {
      if (!names) return undefined;
      const observer = new ResizeObserver(([measured]) => {
        if (measured) setNameWidth(Math.ceil(measured.contentRect.width));
      });
      observer.observe(names);
      return () => observer.disconnect();
    },
  );
  return (
    <div class={styles['scene']} data-scene={scene} style={{ '--name-width': `${nameWidth()}px` }}>
      <div class={styles['sparks']} />
      <div class={styles['snow']} />
      <div class={styles['foreground']} />
    </div>
  );
};
