import type { Friends } from '@volt/world';
import { type Accessor, createMemo, createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';

const MOST_SUGGESTIONS = 10;

interface SuggestionSources {
  readonly friends: Friends;
  readonly name: string;
  readonly onChoose: (name: string) => void;
}

export interface Suggestions {
  readonly names: Accessor<readonly string[]>;
  readonly position: Accessor<number>;
  readonly point: (position: number) => void;
  readonly step: (distance: number) => void;
  readonly open: () => void;
  readonly close: () => void;
  readonly choose: (position: number) => void;
}

export const findTyped = (name: string, typedName: string): number =>
  name.toLowerCase().indexOf(typedName.toLowerCase());

export const createSuggestions = (props: SuggestionSources): Suggestions => {
  const friendsById = followSource(props.friends, (friends) => friends.friendsById);
  const [isOpen, setOpen] = createSignal(false);
  const [position, setPosition] = createSignal(0);
  const names = createMemo(() =>
    isOpen()
      ? Array.from(friendsById().values(), ({ name }) => name)
          .filter((name) => findTyped(name, props.name) >= 0)
          .slice(0, MOST_SUGGESTIONS)
      : [],
  );
  const open = (): void => {
    setPosition(0);
    setOpen(true);
  };
  const close = (): void => {
    setOpen(false);
  };
  return {
    names,
    position,
    open,
    close,
    point: (newPosition) => setPosition(newPosition),
    step: (distance) => {
      const count = names().length;
      if (count > 0) setPosition((position() + distance + count) % count);
      else if (distance > 0 && props.name === '') open();
    },
    choose: (chosenPosition) => {
      const name = names()[chosenPosition];
      if (name === undefined) return;
      close();
      props.onChoose(name);
    },
  };
};
