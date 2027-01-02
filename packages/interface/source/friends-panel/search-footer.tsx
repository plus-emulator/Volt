import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { HiddenText } from '../hidden-text/hidden-text.tsx';
import { isUprightPhone } from '../is-phone.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './friend-list-footer.module.css';

interface SearchFooterProps {
  readonly text: string;
  readonly onInput: (text: string) => void;
  readonly onSearch: () => void;
}

const LONGEST_NAME = 25;

export const SearchFooter = (props: SearchFooterProps) => {
  const readText = useWindowTexts();
  return (
    <footer class={[styles['footer'], styles['search']]} data-part="tray">
      <TextField
        type="search"
        label={readText('friendlist.tip.searchstr')}
        longestText={LONGEST_NAME}
        text={props.text}
        onInput={props.onInput}
        onEnter={props.onSearch}
      />
      <PushButton onPress={props.onSearch}>
        <ArtIcon name="friend-search" title="" />
        <Show when={isUprightPhone()} fallback={readText('generic.search')}>
          <HiddenText>{readText('generic.search')}</HiddenText>
        </Show>
      </PushButton>
    </footer>
  );
};
