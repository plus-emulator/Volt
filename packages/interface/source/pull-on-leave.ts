type LeaveEvent = PointerEvent & { readonly currentTarget: Element };

export const pullOnLeave =
  (pull: () => void) =>
  ({ currentTarget, pointerType }: LeaveEvent): void => {
    if (pointerType === 'mouse' && currentTarget.matches(':active')) pull();
  };
