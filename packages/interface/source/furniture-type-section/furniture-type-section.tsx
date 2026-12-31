import type { FurnitureType } from '@volt/world';
import { createMemo, createSignal, Loading, Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { TextField } from '../text-field/text-field.tsx';
import type { ListedFurniture } from '../wired-chest-controls.ts';
import { Section } from '../wired-fields/section.tsx';
import { WiredTable } from '../wired-table/wired-table.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './furniture-type-section.module.css';
import { findChosen, listFurnitureColumns, searchFurniture } from './furniture-types.ts';

interface FurnitureTypeSectionProps {
  readonly isDisabled?: boolean;
  readonly loadList: () => Promise<readonly ListedFurniture[]>;
  readonly describe: FurnitureDescriber;
  readonly chosen: FurnitureType | undefined;
  readonly onChoose: (furniture: FurnitureType) => void;
}

const FurnitureTypeTable = (props: FurnitureTypeSectionProps) => {
  const text = useWiredTexts();
  const columns = listFurnitureColumns(text);
  const list = createMemo(() => props.loadList());
  const [words, setWords] = createSignal('');
  const chosen = createMemo(() => findChosen(list(), props.chosen));
  const found = createMemo(() => searchFurniture(list(), words()));
  const choose = (id: string | number): void => {
    const listed = list().find((candidate) => candidate.id === id);
    if (listed) props.onChoose({ kind: listed.kind, typeId: listed.typeId, posterId: listed.posterId });
  };
  return (
    <>
      <div class={styles['line']}>
        {text('wiredcontracts.element.itemtype.furni_code')}
        <output class={styles['code']} data-empty={chosen() ? undefined : ''}>
          {chosen()?.code ?? text('wiredcontracts.element.itemtype.furni_code.placeholder')}
        </output>
      </div>
      <div class={styles['line']}>
        {text('wiredcontracts.element.itemtype.search')}
        <TextField
          type="text"
          label={text('wiredcontracts.element.itemtype.search')}
          hint=""
          text={words()}
          onInput={setWords}
        />
      </div>
      <div class={styles['table']}>
        <WiredTable
          label={text('wiredcontracts.element.itemtype.selection')}
          columns={columns}
          rows={found()}
          selectedId={chosen()?.id}
          onSelect={choose}
        />
      </div>
      <p class={styles['total']}>{text('wiredcontracts.element.show_count', { amount: found().length })}</p>
    </>
  );
};

export const FurnitureTypeSection = (props: FurnitureTypeSectionProps) => {
  const text = useWiredTexts();
  return (
    <fieldset class={styles['group']} disabled={props.isDisabled} data-locked={props.isDisabled ? '' : undefined}>
      <Section
        title={text('wiredcontracts.element.itemtype.selection')}
        aside={
          <span class={styles['picture']}>
            <Show when={props.chosen}>
              {(chosen) => <img src={props.describe({ ...chosen(), state: chosen().posterId }).iconUrl} alt="" />}
            </Show>
          </span>
        }
      >
        <div class={styles['types']}>
          <Loading>
            <FurnitureTypeTable {...props} />
          </Loading>
        </div>
      </Section>
    </fieldset>
  );
};
