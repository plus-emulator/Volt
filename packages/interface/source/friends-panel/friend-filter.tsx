import { createSignal, onSettled, Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './friend-filter.module.css';

export interface FriendFilterProps {
  readonly text: string;
  readonly onSearch: (text: string) => void;
}

const FilterField = (props: FriendFilterProps & { readonly onClose: () => void }) => {
  const readText = useWindowTexts();
  const [form, setForm] = createSignal<HTMLFormElement | undefined>(undefined, { ownedWrite: true });
  onSettled(() => form()?.querySelector('input')?.focus({ preventScroll: true }));
  const clear = (): void => {
    props.onSearch('');
    props.onClose();
  };
  return (
    <form
      ref={setForm}
      class={styles['filter']}
      title={readText('friendlist.tip.search')}
      onSubmit={(event) => event.preventDefault()}
    >
      <TextField
        type="search"
        label={readText('friendlist.tip.search')}
        text={props.text}
        onInput={props.onSearch}
        onLeave={() => {
          if (props.text === '') props.onClose();
        }}
      />
      <ArtButton icon="friend-clear" title="×" label="Clear the search" tip="" onPress={clear} />
    </form>
  );
};

export const FriendFilter = (props: FriendFilterProps) => {
  const readText = useWindowTexts();
  const [isOpen, setOpen] = createSignal(false);
  return (
    <Show
      when={isOpen()}
      fallback={
        <PushButton label={readText('friendlist.tip.search')} onPress={() => setOpen(true)}>
          <ArtIcon name="friend-search" title="Search" />
        </PushButton>
      }
    >
      <FilterField {...props} onClose={() => setOpen(false)} />
    </Show>
  );
};
