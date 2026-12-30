export const observeFit = (frame: HTMLElement, fit: (width: number, height: number) => void): (() => void) => {
  let box: ResizeObserverSize | undefined;
  const refit = (): void => {
    if (box) fit(box.inlineSize, box.blockSize);
  };
  const observer = new ResizeObserver(([entry]) => {
    box = entry?.borderBoxSize[0];
    refit();
  });
  observer.observe(frame, { box: 'border-box' });
  addEventListener('resize', refit);
  return () => {
    observer.disconnect();
    removeEventListener('resize', refit);
  };
};
