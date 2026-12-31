import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './chest-panel.module.css';
import type { ChestWindowProps } from './chest-window-props.ts';
import { followStarter } from './follow-starter.ts';
import { PurchaseWindow } from './purchase-window.tsx';

const ONE = 1;

interface WiredUpgradeWindowProps extends ChestWindowProps {
  readonly onBuy: () => void;
}

export const WiredUpgradeWindow = (props: WiredUpgradeWindowProps) => {
  const readText = useWindowTexts();
  const isStarter = followStarter(props);
  const problem = () =>
    isStarter()
      ? readText('wiredchests.upgrade.wired.error', {
          reason: readText('wiredchests.upgrade.wired.error.reason.rookie_chest'),
        })
      : undefined;
  return (
    <PurchaseWindow
      {...props}
      mark={<img src={props.controls.locateImage('catalogue/icon_80.png')} alt="" />}
      price={<b>{readText('wiredchests.upgrade.wired.cost')}</b>}
      problem={problem()}
      amount={ONE}
    >
      <h4>{readText('wiredchests.upgrade.wired.info')}</h4>
      <p class={styles['warning']}>
        <StyledText name="wiredchests.big_fat_warning" onFollow={props.controls.links.follow} />
      </p>
    </PurchaseWindow>
  );
};
