import type { TradePolicy } from '@volt/world';
import { type NamedOption, nameOptions } from '../name-options.ts';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';

const TRADE_OPTIONS: readonly NamedOption<TradePolicy>[] = [
  { value: 'nobody', key: 'navigator.roomsettings.trade_not_allowed' },
  { value: 'owner', key: 'navigator.roomsettings.trade_not_with_Controller' },
  { value: 'everyone', key: 'navigator.roomsettings.trade_allowed' },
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
      options={nameOptions(TRADE_OPTIONS, text)}
      value={props.tradePolicy}
      onChange={props.onChange}
    />
  );
};
