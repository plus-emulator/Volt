import type { MarketSearch } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './market-filters.module.css';

const LONGEST_QUERY = 40;
const LONGEST_PRICE = 10;
const WHOLE_NUMBER = /^\d+$/;

const SEARCH_MODES = [
  { name: 'search_by_activity', orders: [3, 4, 5, 6] },
  { name: 'search_by_value', orders: [1, 2] },
  { name: 'search_advanced', orders: [1, 2, 3, 4, 5, 6] },
] as const;

type SearchMode = (typeof SEARCH_MODES)[number];

const ADVANCED_MODE = SEARCH_MODES[2];

const OFFER_TYPES = [
  { value: 0, title: 'All' },
  { value: 1, title: 'Collectibles' },
  { value: 2, title: 'Furni' },
];

export const FIRST_SEARCH: MarketSearch = {
  query: '',
  lowestPrice: undefined,
  highestPrice: undefined,
  order: SEARCH_MODES[0].orders[0],
  isCombined: true,
  offerType: 0,
};

const readPrice = (text: string): number | undefined => (WHOLE_NUMBER.test(text) ? Number(text) : undefined);

interface ModeButtonsProps {
  readonly mode: SearchMode;
  readonly onChoose: (mode: SearchMode) => void;
}

const ModeButtons = (props: ModeButtonsProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['modes']}>
      <For each={SEARCH_MODES}>
        {(searchMode) => (
          <PushButton isPressed={props.mode === searchMode} onPress={() => props.onChoose(searchMode)}>
            {readText(`catalog.marketplace.${searchMode.name}`)}
          </PushButton>
        )}
      </For>
    </div>
  );
};

interface AdvancedFieldsProps {
  readonly onChange: (part: Partial<MarketSearch>) => void;
}

const AdvancedFields = (props: AdvancedFieldsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <span class={styles['nameTitle']}>{readText('catalog.marketplace.search_name')}</span>
      <span class={styles['name']}>
        <TextField
          type="search"
          label={readText('catalog.marketplace.search_name')}
          longestText={LONGEST_QUERY}
          onInput={(query) => props.onChange({ query })}
        />
      </span>
      <span class={styles['priceTitle']}>{readText('catalog.marketplace.search_price')}</span>
      <span class={styles['lowest']}>
        <TextField
          type="text"
          label=""
          longestText={LONGEST_PRICE}
          onInput={(text) => props.onChange({ lowestPrice: readPrice(text) })}
        />
      </span>
      <span class={styles['highest']}>
        <TextField
          type="text"
          label=""
          longestText={LONGEST_PRICE}
          onInput={(text) => props.onChange({ highestPrice: readPrice(text) })}
        />
      </span>
    </>
  );
};

interface SharedFieldsProps extends AdvancedFieldsProps {
  readonly mode: SearchMode;
  readonly search: MarketSearch;
}

const SharedFields = (props: SharedFieldsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <span class={styles['typeTitle']}>Type</span>
      <span class={styles['type']}>
        <SelectField
          look="boxed"
          title="Type"
          isTitleHidden
          options={OFFER_TYPES}
          value={props.search.offerType}
          onChange={(offerType) => props.onChange({ offerType })}
        />
      </span>
      <span class={styles['orderTitle']}>{readText('catalog.marketplace.sort_order')}</span>
      <span class={styles['order']}>
        <SelectField
          look="boxed"
          title={readText('catalog.marketplace.sort_order')}
          isTitleHidden
          options={props.mode.orders.map((order) => ({
            value: order,
            title: readText(`catalog.marketplace.sort.${order}`),
          }))}
          value={props.search.order}
          onChange={(order) => props.onChange({ order })}
        />
      </span>
      <span class={styles['combine']}>
        <CheckField
          title={readText('catalog.marketplace.combine_uniques')}
          isChecked={props.search.isCombined}
          onChange={(isCombined) => props.onChange({ isCombined })}
        />
      </span>
    </>
  );
};

interface MarketFiltersProps {
  readonly onSearch: (search: MarketSearch) => void;
}

export const MarketFilters = (props: MarketFiltersProps) => {
  const readText = useWindowTexts();
  const [mode, setMode] = createSignal<SearchMode>(SEARCH_MODES[0]);
  const [draft, setDraft] = createSignal(FIRST_SEARCH);
  const isAdvanced = () => mode() === ADVANCED_MODE;
  const change = (part: Partial<MarketSearch>): void => {
    const next = { ...draft(), ...part };
    setDraft(next);
    if (!isAdvanced() || part.isCombined !== undefined) props.onSearch(next);
  };
  const choose = (chosen: SearchMode): void => {
    setMode(chosen);
    const { isCombined, offerType } = draft();
    const next = { ...FIRST_SEARCH, isCombined, offerType, order: chosen.orders[0] };
    setDraft(next);
    if (chosen !== ADVANCED_MODE) props.onSearch(next);
  };
  return (
    <>
      <ModeButtons mode={mode()} onChoose={choose} />
      <div class={styles['filters']} data-mode={isAdvanced() ? 'advanced' : 'simple'}>
        <Show when={isAdvanced()}>
          <AdvancedFields onChange={change} />
          <span class={styles['search']}>
            <PushButton onPress={() => props.onSearch(draft())}>{readText('generic.search')}</PushButton>
          </span>
        </Show>
        <SharedFields mode={mode()} search={draft()} onChange={change} />
      </div>
    </>
  );
};
