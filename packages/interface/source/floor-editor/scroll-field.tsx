import type { Element as SolidElement } from 'solid-js';
import { createSmoothScroll, WHEEL_PIXELS_PER_LINE } from '../create-smooth-scroll.ts';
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
  let field: HTMLElement | undefined;
  const view = createScrollView();
  const smoothScroll = createSmoothScroll();
  const turn = (event: WheelEvent): void => {
    const distance = (event.deltaY || (event.shiftKey ? event.deltaX : 0)) * FIELD_STEP;
    if (!field || distance === 0 || event.ctrlKey) return;
    event.preventDefault();
    smoothScroll.scroll(field, event.shiftKey && props.canTurnSideways ? { left: distance } : { top: distance });
  };
  return (
    <>
      <div
        ref={(element) => {
          field = element;
          view.followField(element);
          props.onReady(element);
        }}
        class={styles['field']}
        onWheel={turn}
        onScroll={view.readPlace}
        onScrollEnd={smoothScroll.rest}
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
        onMove={(top) => field?.scrollTo({ top })}
        onTurn={(distance) => field && smoothScroll.scroll(field, { top: distance * SCROLLBAR_STEP })}
      />
      <StepScrollbar
        direction="lying"
        place={view.place().left}
        shownLength={view.size().width}
        fullLength={view.size().fullWidth}
        onMove={(left) => field?.scrollTo({ left })}
        onTurn={(distance) => field && smoothScroll.scroll(field, { left: distance * SCROLLBAR_STEP })}
      />
    </>
  );
};
