import type { HoldingOwner, WiredFault } from '@volt/world';
import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const FaultWindow = lazy(() => import('./fault-window.tsx'), { export: 'FaultWindow' });
const HoldingsWindow = lazy(() => import('./holdings-window.tsx'), { export: 'HoldingsWindow' });
const PlayerHoldingsWindow = lazy(() => import('./player-holdings-window.tsx'), { export: 'PlayerHoldingsWindow' });
const RoomLogWindow = lazy(() => import('./room-log-window.tsx'), { export: 'RoomLogWindow' });
const TransactionsWindow = lazy(() => import('../transactions-window/transactions-window.tsx'), {
  export: 'TransactionsWindow',
});

export interface OpenWiredWindows {
  readonly fault?: WiredFault | undefined;
  readonly holdingsOf?: string | undefined;
  readonly holdingOwner?: HoldingOwner | undefined;
  readonly hasRoomLog?: boolean;
  readonly hasTransactions?: boolean;
}

interface WiredWindowsProps {
  readonly controls: Pick<HotelControls, 'openHelpPage' | 'profile' | 'room' | 'wired' | 'wiredChests' | 'wiredMenu'>;
  readonly opened: OpenWiredWindows;
  readonly onChange: (change: OpenWiredWindows) => void;
}

export const WiredWindows = (props: WiredWindowsProps) => (
  <>
    <LoadedPanel when={props.opened.fault}>
      {(fault) => <FaultWindow fault={fault()} onClose={() => props.onChange({ fault: undefined })} />}
    </LoadedPanel>
    <LoadedPanel when={props.opened.hasRoomLog}>
      <RoomLogWindow controls={props.controls.wiredMenu} onClose={() => props.onChange({ hasRoomLog: false })} />
    </LoadedPanel>
    <LoadedPanel when={props.opened.holdingsOf} isKeyed>
      {(variableId) => (
        <HoldingsWindow
          controls={props.controls}
          variableId={variableId()}
          onManage={(holdingOwner) => props.onChange({ holdingOwner })}
          onClose={() => props.onChange({ holdingsOf: undefined })}
        />
      )}
    </LoadedPanel>
    <LoadedPanel when={props.opened.holdingOwner}>
      {(owner) => (
        <PlayerHoldingsWindow
          controls={props.controls}
          owner={owner()}
          onClose={() => props.onChange({ holdingOwner: undefined })}
        />
      )}
    </LoadedPanel>
    <LoadedPanel when={props.opened.hasTransactions}>
      <TransactionsWindow controls={props.controls} onClose={() => props.onChange({ hasTransactions: false })} />
    </LoadedPanel>
  </>
);
