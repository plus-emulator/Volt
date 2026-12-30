import { createSignal, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';

export interface FriendFilterProps {
  readonly text: string;
  readonly onSearch: (text: string) => void;
}

const FilterField = (props: FriendFilterProps & { readonly onLeave: () => void }) => {
  const [form, setForm] = createSignal<HTMLFormElement | undefined>(undefined, { ownedWrite: true });
  onSettled(() => form()?.querySelector('input')?.focus({ preventScroll: true }));
  return (
    <form ref={setForm} onSubmit={(event) => event.preventDefault()}>
      <TextField
        type="search"
        label="Search users"
        text={props.text}
        onInput={props.onSearch}
        onLeave={props.onLeave}
      />
    </form>
  );
};

export const FriendFilter = (props: FriendFilterProps) => {
  const [isOpen, setOpen] = createSignal(false);
  return (
    <Show
      when={isOpen()}
      fallback={
        <PushButton label="Search users" onPress={() => setOpen(true)}>
          <ArtIcon name="friend-search" title="Search" />
        </PushButton>
      }
    >
      <FilterField {...props} onLeave={() => setOpen(props.text !== '')} />
    </Show>
  );
};
