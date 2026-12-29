import { createEffect, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { countPages } from '../count-pages.ts';
import { describeRefusal } from './describe-refusal.ts';
import { HoldingRows } from './holding-rows.tsx';
import type { VariablePageProps } from './variable-page-props.ts';
import styles from './wired-menu-panel.module.css';

interface HoldingListProps extends VariablePageProps {
  readonly onOpen: (accountId: number) => void;
}

const FIRST_PAGE = 1;

const ORDERS: readonly SelectOption<number>[] = [
  { value: 0, title: 'Highest value first' },
  { value: 1, title: 'Lowest value first' },
  { value: 3, title: 'Newest first' },
  { value: 2, title: 'Oldest first' },
  { value: 5, title: 'Last changed first' },
  { value: 4, title: 'Longest unchanged first' },
];

export const HoldingList = (props: HoldingListProps) => {
  const { commands, menu } = props.controls;
  const [search, setSearch] = createSignal({ order: 0, pageNumber: FIRST_PAGE });
  const holdings = followSource(menu, ({ content }) => content.holdings);
  const refusal = followSource(menu, ({ content }) => content.refusal);
  const page = () => (holdings()?.variableId === props.variable.id ? holdings() : undefined);
  const describeEmptiness = () => (page() ? 'No player holds it.' : describeRefusal(refusal()) || 'Loading…');
  createEffect(
    () => ({ ...search(), variableId: props.variable.id }),
    (wanted) => commands.searchHoldings(wanted),
  );
  return (
    <>
      <SelectField
        title="Order"
        isTitleHidden
        options={ORDERS}
        value={search().order}
        onChange={(order) => setSearch({ order, pageNumber: FIRST_PAGE })}
      />
      <div class={styles['list']}>
        <Show when={page()?.total} fallback={<p class={styles['text']}>{describeEmptiness()}</p>}>
          <HoldingRows variable={props.variable} holdings={page()?.holdings ?? []} onOpen={props.onOpen} />
        </Show>
      </div>
      <Show when={page()}>
        {(shown) => (
          <PageTurner
            pageNumber={shown().pageNumber - FIRST_PAGE}
            pageCount={countPages(shown())}
            onTurn={(pageNumber) => setSearch({ order: search().order, pageNumber: pageNumber + FIRST_PAGE })}
          />
        )}
      </Show>
    </>
  );
};
