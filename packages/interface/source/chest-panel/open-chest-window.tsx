import type { Element as SolidElement } from 'solid-js';
import { TransactionsWindow } from '../transactions-window/transactions-window.tsx';
import { WiredTextProvider } from '../wired-texts.tsx';
import { CapacityWindow } from './capacity-window.tsx';
import type { ChestWindowProps } from './chest-window-props.ts';
import { NoticesWindow } from './notices-window.tsx';
import { SettingsWindow } from './settings-window.tsx';

export type ChestWindow = 'settings' | 'notices' | 'upgrade' | 'log';

interface OpenChestWindowProps extends ChestWindowProps {
  readonly name: ChestWindow;
}

const WINDOWS: Readonly<Record<ChestWindow, (props: ChestWindowProps) => SolidElement>> = {
  settings: (props) => <SettingsWindow {...props} />,
  notices: (props) => <NoticesWindow {...props} />,
  upgrade: (props) => <CapacityWindow {...props} />,
  log: (props) => (
    <WiredTextProvider load={props.controls.wired.loadTexts}>
      <TransactionsWindow controls={props.controls} chestId={props.chest.furnitureId} onClose={props.onClose} />
    </WiredTextProvider>
  ),
};

export const OpenChestWindow = (props: OpenChestWindowProps) => <>{WINDOWS[props.name](props)}</>;
