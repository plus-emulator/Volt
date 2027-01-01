import type { Element as SolidElement } from 'solid-js';
import { WHEEL_PIXELS_PER_LINE } from '../create-smooth-scroll.ts';
import { createScrollView } from './create-scroll-view.ts';
import styles from './floor-map.module.css';
import { StepScrollbar } from './step-scrollbar.tsx';

interface ScrollFieldProps {
  readonly canTurnSideways?: boolean;
  readonly onReady: (field: HTMLElement) => void;
  readonly children: SolidElement;
}

const FIELD_STEP = 25 / WHEEL_PIXELS_PER_LINE;
const SCROLLBAR_STEP = 15 / WHEEL_PIXELS_PER_LINE;

export const ScrollField = (props: ScrollFieldProps) => {
  const view = createScrollView();
  const turn = (event: WheelEvent): void => {
    const distance = (event.deltaY || (event.shiftKey ? event.deltaX : 0)) * FIELD_STEP;
    if (distance === 0 || event.ctrlKey) return;
    event.preventDefault();
    view.glide(event.shiftKey && props.canTurnSideways ? { left: distance } : { top: distance });
  };
  return (
    <>
      <div
        ref={(element) => {
          view.followField(element);
          props.onReady(element);
        }}
        class={styles['field']}
        onWheel={turn}
        onScroll={view.followScroll}
      >
        <div ref={view.followContent} class={styles['content']}>
          {props.children}
        </div>
      </div>
      <StepScrollbar
        direction="upright"
        place={view.place().top}
        shownLength={view.size().height}
        fullLength={view.size().fullHeight}
        onMove={(top) => view.jump({ top })}
        onTurn={(distance) => view.glide({ top: distance * SCROLLBAR_STEP })}
      />
      <StepScrollbar
        direction="lying"
        place={view.place().left}
        shownLength={view.size().width}
        fullLength={view.size().fullWidth}
        onMove={(left) => view.jump({ left })}
        onTurn={(distance) => view.glide({ left: distance * SCROLLBAR_STEP })}
      />
    </>
  );
};
