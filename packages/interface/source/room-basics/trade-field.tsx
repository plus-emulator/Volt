import type { TradePolicy } from '@volt/world';
import { SelectField } from '../select-field/select-field.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';

const TRADE_OPTIONS: readonly (readonly [TradePolicy, WindowTextKey])[] = [
  ['nobody', 'navigator.roomsettings.trade_not_allowed'],
  ['owner', 'navigator.roomsettings.trade_not_with_Controller'],
  ['everyone', 'navigator.roomsettings.trade_allowed'],
];

interface TradeFieldProps {
  readonly title: string;
  readonly tradePolicy: TradePolicy;
  readonly onChange: (tradePolicy: TradePolicy) => void;
}

export const TradeField = (props: TradeFieldProps) => {
  const text = useWindowTexts();
  return (
    <SelectField
      title={props.title}
      options={TRADE_OPTIONS.map(([value, key]) => ({ value, title: text(key) }))}
      value={props.tradePolicy}
      onChange={props.onChange}
    />
  );
};
