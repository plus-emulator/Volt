import { type ExchangePart, type FurnitureType, MOST_FURNITURE_IN_PART } from '@volt/world';
import { createSignal, Show, untrack } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { ListedFurniture } from '../wired-chest-controls.ts';
import { WiredFormWindow } from '../wired-form-window/wired-form-window.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import { FurnitureTypeSection } from './furniture-type-section.tsx';
import { CREDITS, FURNITURE, PartBasics } from './part-basics.tsx';

interface PartWindowProps {
  readonly part: ExchangePart | undefined;
  readonly describe: FurnitureDescriber;
  readonly loadFurnitureList: () => Promise<readonly ListedFurniture[]>;
  readonly onSave: (part: ExchangePart) => void;
  readonly onClose: () => void;
}

const WIDTH = 420;
const SHIFT_FROM_CENTER = 375;

export const PartWindow = (props: PartWindowProps) => {
  const text = useWiredTexts();
  const opened = untrack(() => props.part);
  const [kind, setKind] = createSignal<number>(opened?.furniture ? FURNITURE : CREDITS);
  const [amount, setAmount] = createSignal(opened?.amount ?? 1);
  const [furniture, setFurniture] = createSignal<FurnitureType | undefined>(opened?.furniture);
  const [problem, setProblem] = createSignal<string>();
  const isFurniture = () => kind() === FURNITURE;
  const save = (): void => {
    if (!isFurniture()) props.onSave({ amount: amount(), furniture: undefined });
    else if (amount() > MOST_FURNITURE_IN_PART) {
      setProblem(text('wiredcontracts.element.too_many_items', { amount: MOST_FURNITURE_IN_PART }));
    } else if (!furniture()) setProblem(text('wiredcontracts.element.item_not_allowed'));
    else props.onSave({ amount: amount(), furniture: furniture() });
  };
  return (
    <>
      <WiredFormWindow
        title={text(opened ? 'wiredcontracts.edit_element.title' : 'wiredcontracts.add_element.title')}
        width={WIDTH}
        place={[{ middle: innerWidth / 2 + SHIFT_FROM_CENTER }, 'center']}
        canSave
        onSave={save}
        onClose={props.onClose}
      >
        <PartBasics kind={kind()} amount={amount()} onKind={setKind} onAmount={setAmount} />
        <FurnitureTypeSection
          isDisabled={!isFurniture()}
          loadList={props.loadFurnitureList}
          describe={props.describe}
          chosen={furniture()}
          onChoose={setFurniture}
        />
      </WiredFormWindow>
      <Show when={problem()}>
        {(shown) => (
          <ModalCard title={text('wiredfurni.error.title')} text={shown()} onClose={() => setProblem(undefined)}>
            {(close) => <PushButton onPress={close}>{text('generic.ok')}</PushButton>}
          </ModalCard>
        )}
      </Show>
    </>
  );
};
