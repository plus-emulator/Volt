import type { MemberPage } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './member-browser.module.css';
import type { TextReader } from '../window-texts.tsx';

interface MemberPagerProps {
  readonly page: MemberPage;
  readonly word: TextReader;
  readonly onTurn: (pageNumber: number) => void;
}

const LONGEST_PAGE_NUMBER = 3;

export const MemberPager = (props: MemberPagerProps) => {
  const pageCount = () => Math.max(1, props.page.pageCount);
  const [numberText, setNumberText] = createSignal(() => String(props.page.pageNumber + 1));
  const pageWords = () => {
    const [before = '', after = ''] = props
      .word('group.members.pageinfo', {
        amount: String(props.page.matchCount),
        totalPages: String(pageCount()),
      })
      .split('%page%');
    return { before, after };
  };
  const turnToWanted = (): void => {
    const wantedNumber = Math.min(Math.max(1, Number.parseInt(numberText(), 10) || 1), pageCount());
    setNumberText(String(wantedNumber));
    if (wantedNumber !== props.page.pageNumber + 1) props.onTurn(wantedNumber - 1);
  };
  return (
    <div class={styles['pager']}>
      <Show when={props.page.pageNumber > 0}>
        <PushButton label="Previous page" onPress={() => props.onTurn(props.page.pageNumber - 1)}>
          <ArtIcon name="group-page-previous" title="‹" />
        </PushButton>
      </Show>
      <span class={styles['pageWords']}>
        {pageWords().before}
        <TextField
          type="text"
          label="Page"
          text={numberText()}
          longestText={LONGEST_PAGE_NUMBER}
          onInput={setNumberText}
          onEnter={turnToWanted}
          onLeave={turnToWanted}
        />
        {pageWords().after}
      </span>
      <Show when={props.page.pageNumber + 1 < props.page.pageCount}>
        <PushButton label="Next page" onPress={() => props.onTurn(props.page.pageNumber + 1)}>
          <ArtIcon name="group-page-next" title="›" />
        </PushButton>
      </Show>
    </div>
  );
};
