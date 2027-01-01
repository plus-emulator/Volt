import { createEffect, createSignal, type Element as SolidElement, untrack } from 'solid-js';
import { isTyping } from '../is-typing.ts';

interface SetAsideProps {
  readonly isAside: boolean;
  readonly isUnseen?: boolean;
  readonly children: SolidElement;
}

export const SetAside = (props: SetAsideProps) => {
  const [frame, setFrame] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  createEffect(
    () => props.isAside,
    (isAside, wasAside) => {
      if (wasAside && !isAside && !isTyping()) untrack(frame)?.querySelector('section')?.focus({ preventScroll: true });
    },
  );
  return (
    <div ref={setFrame} hidden={props.isAside} style={{ visibility: props.isUnseen ? 'hidden' : undefined }}>
      {props.children}
    </div>
  );
};
