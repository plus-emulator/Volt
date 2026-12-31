const holdLines = (viewport: Element, start: MouseEvent): void => {
  const press = new AbortController();
  const { signal } = press;
  let pointerTop = start.clientY;
  document.addEventListener(
    'mousemove',
    ({ buttons, clientY }) => {
      if (buttons === 0) {
        press.abort();
        return;
      }
      viewport.scrollBy(0, pointerTop - clientY);
      pointerTop = clientY;
    },
    { signal },
  );
  document.addEventListener('mouseup', () => press.abort(), { signal });
};

export const dragToScroll = (frame: HTMLElement): void => {
  let pressedAt = 0;
  frame.addEventListener('mousedown', (event) => {
    pressedAt = event.clientY;
    const viewport = frame.firstElementChild;
    const isOnScrollbar = event.target === viewport && viewport && event.offsetX >= viewport.clientWidth;
    if (viewport && event.button === 0 && !isOnScrollbar) holdLines(viewport, event);
  });
  frame.addEventListener(
    'click',
    (event) => {
      const hasDragged = event.detail > 0 && Math.abs(event.clientY - pressedAt) >= 1;
      if (hasDragged) event.stopPropagation();
    },
    { capture: true },
  );
};
