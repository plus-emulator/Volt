import { createSignal, onSettled } from 'solid-js';
import { IS_TOUCH } from '../is-phone.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './habbicon-picker.module.css';

interface HabbiconSearchProps {
  readonly query: string;
  readonly onSearch: (query: string) => void;
  readonly onBrowse: () => void;
}

export const HabbiconSearch = (props: HabbiconSearchProps) => {
  const readText = useWindowTexts();
  const [row, setRow] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  onSettled(() => {
    if (!IS_TOUCH) row()?.querySelector('input')?.focus({ preventScroll: true });
  });
  return (
    <div ref={setRow} class={styles['commands']}>
      <TextField
        type="search"
        label={readText('generic.search')}
        longestText={24}
        text={props.query}
        onInput={props.onSearch}
      />
      <LookButton look="night" onPress={props.onBrowse}>
        {readText('habbicons.hud.get_more')}
      </LookButton>
    </div>
  );
};
