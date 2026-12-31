import { createMemo, createSignal, type Element as SolidElement } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { ChestWindowProps } from './chest-window-props.ts';
import styles from './purchase-window.module.css';

interface PurchaseWindowProps extends ChestWindowProps {
  readonly mark?: SolidElement;
  readonly price: SolidElement;
  readonly problem: string | undefined;
  readonly amount: number;
  readonly children: SolidElement;
  readonly onBuy: () => void;
}

const PURCHASE_RULES: WindowRules = { size: [353, 287], place: 'center', margins: [33, 0, 0] };
const FRONT = 2;

export const PurchaseWindow = (props: PurchaseWindowProps) => {
  const readText = useWindowTexts();
  const { building, room } = props.controls;
  const [boughtAmount, setBoughtAmount] = createSignal<number>();
  const canBuy = () => props.problem === undefined && boughtAmount() !== props.amount;
  const buy = (): void => {
    setBoughtAmount(props.amount);
    props.onBuy();
  };
  const typeId = followSource(room, ({ floorFurniture }) => floorFurniture.get(props.chest.furnitureId)?.typeId);
  const picture = createMemo(async () => {
    const chestType = typeId();
    if (chestType === undefined) return undefined;
    const painter = await building.loadFurniturePainter({ kind: 'floor', typeId: chestType, state: '' });
    return painter?.paint(FRONT, '');
  });
  return (
    <Panel title={readText('wiredchests.upgrade.title')} rules={PURCHASE_RULES} onClose={props.onClose}>
      <div class={styles['purchase']}>
        <div class={styles['picture']}>
          <PaintedImage image={picture()} />
          {props.mark}
        </div>
        <div class={styles['facts']}>{props.children}</div>
        <span class={styles['price']}>
          {readText('catalog.purchase.confirmation.dialog.cost')} {props.price}
        </span>
        <p class={styles['problem']}>{props.problem}</p>
        <div class={styles['buttons']}>
          <PushButton onPress={props.onClose}>{readText('catalog.purchase_confirmation.cancel')}</PushButton>
          <LookButton look="thick" isMainAction isDisabled={!canBuy()} onPress={buy}>
            {readText('catalog.purchase_confirmation.buy')}
          </LookButton>
        </div>
      </div>
    </Panel>
  );
};
