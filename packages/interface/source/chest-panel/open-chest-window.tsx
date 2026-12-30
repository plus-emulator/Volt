import { type Element as SolidElement, Loading } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import { TransactionLog } from '../transaction-log/transaction-log.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ChestNoticeForm } from './chest-notice-form.tsx';
import type { ChestPageProps } from './chest-page-props.ts';
import styles from './chest-panel.module.css';
import { ChestSettingsForm } from './chest-settings-form.tsx';
import { ChestUpgrade } from './chest-upgrade.tsx';

export type ChestWindow = 'settings' | 'notices' | 'upgrade' | 'log';

interface OpenChestWindowProps extends ChestPageProps {
  readonly name: ChestWindow;
  readonly typeName: string;
  readonly onClose: () => void;
}

const TITLES: Readonly<Record<ChestWindow, WindowTextKey>> = {
  settings: 'wiredchests.settings.title',
  notices: 'wiredchests.notification_settings.title',
  upgrade: 'wiredchests.upgrade.title',
  log: 'wiredchests.logs.title',
};

const WINDOWS: Readonly<Record<ChestWindow, (props: ChestPageProps) => SolidElement>> = {
  settings: (props) => <ChestSettingsForm {...props} />,
  notices: (props) => <ChestNoticeForm {...props} />,
  upgrade: (props) => <ChestUpgrade {...props} />,
  log: (props) => <TransactionLog controls={props.controls} chestId={props.chest.furnitureId} />,
};

export const OpenChestWindow = (props: OpenChestWindowProps) => {
  const readText = useWindowTexts();
  return (
    <Panel title={readText(TITLES[props.name], { chest_type: props.typeName })} onClose={props.onClose}>
      <div class={styles['window']}>
        <Loading>{WINDOWS[props.name](props)}</Loading>
      </div>
    </Panel>
  );
};
