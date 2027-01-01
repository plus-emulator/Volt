import type { TradePolicy } from '@volt/world';
import { createMemo, createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TradeField } from '../room-basics/trade-field.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-category-panel.module.css';

interface RoomCategoryPanelProps {
  readonly roomId: number;
  readonly controls: Pick<HotelControls, 'navigator' | 'ownership'>;
}

const CATEGORY_RULES: WindowRules = { size: [310, 'auto'], place: 'center', isKeptInside: true };

export const RoomCategoryPanel = (props: RoomCategoryPanelProps) => {
  const readText = useWindowTexts();
  const { commands } = props.controls.ownership;
  const categories = followSource(props.controls.navigator.navigator, (source) => source.categories);
  const offered = createMemo(() => categories().filter(({ canChoose }) => canChoose));
  const [chosenId, setChosenId] = createSignal<number>();
  const [tradePolicy, setTradePolicy] = createSignal<TradePolicy>('nobody');
  const categoryId = () => chosenId() ?? offered()[0]?.id;
  onSettled(() => commands.requestCategories());
  const save = (): void => {
    const chosen = categoryId();
    if (chosen !== undefined) commands.chooseCategory(props.roomId, chosen, tradePolicy());
  };
  return (
    <Panel title={readText('enforce.category.title')} rules={CATEGORY_RULES} isModal onClose={commands.forgetCategory}>
      <div class={styles['choices']}>
        <SelectField
          title={readText('enforce.category.body.text.multiline')}
          options={offered().map(({ id, name }) => ({ value: id, title: name }))}
          value={categoryId() ?? 0}
          onChange={setChosenId}
        />
        <TradeField
          title={readText('enforce.category.trade.setting')}
          tradePolicy={tradePolicy()}
          onChange={setTradePolicy}
        />
        <PushButton isDisabled={categoryId() === undefined} onPress={save}>
          {readText('enforce.category.ok')}
        </PushButton>
      </div>
    </Panel>
  );
};
