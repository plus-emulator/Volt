import { createSignal } from 'solid-js';

const [dismissed, setDismissed] = createSignal(new WeakSet<object>(), { equals: false });

export const dismiss = (message: object): void => {
  setDismissed((known) => known.add(message));
};

export const hideDismissed = <Message extends object>(message: Message | undefined): Message | undefined =>
  message && !dismissed().has(message) ? message : undefined;
