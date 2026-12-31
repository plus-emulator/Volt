import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { TransactionLog } from '../transaction-log/transaction-log.tsx';
import type { WiredChestControls } from '../wired-chest-controls.ts';
import { useWiredTexts } from '../wired-texts.tsx';

interface RoomTransactionsProps {
  readonly controls: WiredChestControls;
  readonly onClose: () => void;
}

const TRANSACTIONS_RULES: WindowRules = { place: 'center' };

export const RoomTransactions = (props: RoomTransactionsProps) => {
  const text = useWiredTexts();
  return (
    <Panel title={text('wiredchests.logs.title')} rules={TRANSACTIONS_RULES} onClose={props.onClose}>
      <TransactionLog controls={props.controls} />
    </Panel>
  );
};
