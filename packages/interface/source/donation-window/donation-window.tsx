import type { FurnitureType } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { FurnitureTypeSection } from '../furniture-type-section/furniture-type-section.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { NumberInput } from '../number-field/number-input.tsx';
import { Section } from '../wired-fields/section.tsx';
import { ProblemAlert } from '../wired-form-window/problem-alert.tsx';
import { WiredFormWindow } from '../wired-form-window/wired-form-window.tsx';
import { useWiredTexts, WiredTextProvider } from '../wired-texts.tsx';
import styles from './donation-window.module.css';

interface DonationWindowProps {
  readonly controls: Pick<HotelControls, 'building' | 'wired' | 'wiredChests'>;
  readonly onClose: () => void;
}

const WIDTH = 420;
const MOST_FURNITURE = 500;

const DonationForm = (props: DonationWindowProps) => {
  const text = useWiredTexts();
  const { building } = props.controls;
  const { commands, loadFurnitureList } = props.controls.wiredChests;
  const describer = createMemo(() => building.loadDescriber());
  const [furniture, setFurniture] = createSignal<FurnitureType>();
  const [amount, setAmount] = createSignal(1);
  const [hasProblem, setHasProblem] = createSignal(false);
  const donate = (): void => {
    const chosen = furniture();
    if (chosen) commands.requestSandboxFurniture(chosen, amount());
    else setHasProblem(true);
  };
  return (
    <>
      <WiredFormWindow
        title={text('selfdonation.title')}
        width={WIDTH}
        saveTitle={text('selfdonation.donate')}
        canSave
        onSave={donate}
        onClose={props.onClose}
      >
        <Section title={text('selfdonation.amount')}>
          <div class={styles['amount']}>
            <NumberInput
              label={text('selfdonation.amount')}
              least={1}
              most={MOST_FURNITURE}
              value={amount()}
              onChange={setAmount}
            />
          </div>
        </Section>
        <FurnitureTypeSection
          loadList={loadFurnitureList}
          describe={describer()}
          chosen={furniture()}
          onChoose={setFurniture}
        />
      </WiredFormWindow>
      <Show when={hasProblem()}>
        <ProblemAlert text={text('selfdonation.select_item')} onClose={() => setHasProblem(false)} />
      </Show>
    </>
  );
};

export const DonationWindow = (props: DonationWindowProps) => (
  <WiredTextProvider load={props.controls.wired.loadTexts}>
    <DonationForm {...props} />
  </WiredTextProvider>
);
