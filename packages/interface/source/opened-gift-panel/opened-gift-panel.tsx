import type { OpenedGiftContent } from '@volt/world';
import { createMemo, Loading } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { GiftCommands } from './gift-commands.tsx';
import styles from './opened-gift-panel.module.css';

export interface OpenedGiftPanelProps {
  readonly gift: OpenedGiftContent;
  readonly building: BuildingControls;
  readonly onGiveBack: (recipientName: string) => void;
  readonly onClose: () => void;
}

const GIFT_RULES: WindowRules = { size: [342, 'auto'], place: 'center', margins: [36, 3, 3], dragArea: 'window' };

export const OpenedGiftPanel = (props: OpenedGiftPanelProps) => {
  loadPanelArt('opened-gift');
  const describer = createMemo(() => props.building.loadDescriber());
  const description = () => describer()(props.gift.product);
  return (
    <Panel title="Your gift" rules={GIFT_RULES} onClose={props.onClose}>
      <div class={styles['gift']}>
        <Loading fallback="…">
          <div class={styles['product']}>
            <span class={styles['star']}>
              <img src={description().iconUrl} alt="" />
            </span>
            <p class={styles['place']}>
              You open the gift and find <strong>{description().title}</strong>.{' '}
              {props.gift.isInRoom ? 'It stands in the room.' : 'It is in your inventory.'}
            </p>
          </div>
        </Loading>
        <GiftCommands {...props} />
      </div>
    </Panel>
  );
};
