import { createSignal } from 'solid-js';
import { isComposing } from '../is-composing.ts';
import styles from './wired-pager.module.css';

interface PageFieldProps {
  readonly pageNumber: number;
  readonly lastPage: number;
  readonly onTurn: (pageNumber: number) => void;
}

export const FIRST_PAGE = 1;

const readPage = (typed: string, lastPage: number): number =>
  Math.min(lastPage, Math.max(FIRST_PAGE, Math.trunc(Number(typed)) || FIRST_PAGE));

export const PageField = (props: PageFieldProps) => {
  const [typed, setTyped] = createSignal<string>();
  const turnToTyped = (): void => {
    const wanted = readPage(typed() ?? String(props.pageNumber), props.lastPage);
    setTyped(undefined);
    if (wanted !== props.pageNumber) props.onTurn(wanted);
  };
  return (
    <input
      class={styles['number']}
      data-part="field"
      aria-label="Page"
      inputmode="numeric"
      value={typed() ?? String(props.pageNumber)}
      onInput={(event) => setTyped(event.currentTarget.value)}
      onBlur={turnToTyped}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && !isComposing(event)) turnToTyped();
      }}
    />
  );
};
