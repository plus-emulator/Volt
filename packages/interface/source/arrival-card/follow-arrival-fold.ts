import { type Accessor, createEffect, createSignal } from 'solid-js';

const SHOWN_MILLISECONDS = 5000;

interface ArrivalFold {
  readonly isOpen: Accessor<boolean>;
  readonly fold: () => void;
  readonly hover: (isHovered: boolean) => void;
}

export const followArrivalFold = (shownRoomId: Accessor<number | undefined>): ArrivalFold => {
  const [foldedRoomId, setFoldedRoomId] = createSignal<number>();
  const [isHovered, setIsHovered] = createSignal(false);
  const isOpen = () => shownRoomId() !== undefined && foldedRoomId() !== shownRoomId();
  const fold = (): void => {
    setFoldedRoomId(shownRoomId());
  };
  createEffect(
    () => isOpen() && !isHovered(),
    (isCounting) => {
      if (!isCounting) return undefined;
      const timer = setTimeout(fold, SHOWN_MILLISECONDS);
      return () => clearTimeout(timer);
    },
  );
  return { isOpen, fold, hover: setIsHovered };
};
