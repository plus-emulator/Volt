import { type Accessor, onCleanup, onSettled } from 'solid-js';
import { isComposing } from '../is-composing.ts';
import { isTyping } from '../is-typing.ts';

const USED_SEARCH_FIELD = 'input[type="search"]:not(:placeholder-shown)';

const hasOwnUse = (target: EventTarget | null): boolean =>
  target instanceof Element && (target.closest('dialog') !== null || target.matches(USED_SEARCH_FIELD));

const isClosingKey = (event: KeyboardEvent): boolean =>
  event.key === 'Escape' &&
  !event.defaultPrevented &&
  !isComposing(event) &&
  !hasOwnUse(event.target) &&
  !document.querySelector(':popover-open');

const findOpener = (): HTMLElement | undefined => {
  const pressed = document.activeElement;
  const menu = pressed?.closest('[popover]');
  const opener = menu ? document.querySelector(`[popovertarget="${CSS.escape(menu.id)}"]`) : pressed;
  return opener instanceof HTMLElement ? opener : undefined;
};

export const holdFocus = (panel: Accessor<HTMLElement | undefined>, close: () => void): void => {
  const opener = findOpener();
  const hasFocus = (): boolean => panel()?.contains(document.activeElement) ?? false;
  const closeOnKey = (event: KeyboardEvent): void => {
    if (!isClosingKey(event)) return;
    event.preventDefault();
    if (isTyping()) panel()?.focus({ preventScroll: true });
    else close();
  };
  onSettled(() => {
    panel()?.addEventListener('keydown', closeOnKey);
    if (!isTyping() && !hasFocus()) panel()?.focus({ preventScroll: true });
  });
  const returnFocus = (): void => {
    if (document.activeElement === document.body) opener?.focus({ preventScroll: true });
  };
  onCleanup(() => {
    if (hasFocus()) queueMicrotask(returnFocus);
  });
};
