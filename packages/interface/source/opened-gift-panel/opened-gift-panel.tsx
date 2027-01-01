import type { OpenedGiftContent } from '@volt/world';
import { createMemo, Loading, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { BuildingControls } from '../building-controls.ts';
import { FurnitureFront } from '../furniture-front/furniture-front.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { RoomSelection } from '../room-selection.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { GiftCommands } from './gift-commands.tsx';
import styles from './opened-gift-panel.module.css';

export interface OpenedGiftPanelProps {
  readonly gift: OpenedGiftContent;
  readonly building: BuildingControls;
  readonly selection: Pick<RoomSelection, 'selectHolder'>;
  readonly onGiveBack: (recipientName: string) => void;
  readonly onClose: () => void;
}

const GIFT_RULES: WindowRules = { size: [342, 'auto'], place: 'center', margins: [36, 3, 3], dragArea: 'window' };

const SURFACES: ReadonlyMap<string, WindowTextKey> = new Map([
  ['floor', 'inventory.furni.item.floor.name'],
  ['landscape', 'inventory.furni.item.landscape.name'],
  ['wallpaper', 'inventory.furni.item.wallpaper.name'],
]);

interface GiftProductProps extends Pick<OpenedGiftPanelProps, 'gift' | 'building'> {
  readonly className: string;
}

const GiftPicture = (props: GiftProductProps) => {
  const describer = createMemo(() => props.building.loadDescriber());
  return (
    <span class={styles['star']}>
      <Show
        when={props.gift.product.kind === 'wall'}
        fallback={
          <FurnitureFront
            furniture={{ ...props.gift.product, state: '' }}
            loadPainter={props.building.loadFurniturePainter}
          />
        }
      >
        <Show
          when={SURFACES.has(props.className)}
          fallback={<img src={describer()(props.gift.product).iconUrl} alt="" />}
        >
          <ArtIcon name={`gift-${props.className}`} title="" />
        </Show>
      </Show>
    </span>
  );
};

const GiftProduct = (props: GiftProductProps) => {
  const text = useWindowTexts();
  const describer = createMemo(() => props.building.loadDescriber());
  const surfaceKey = () => SURFACES.get(props.className);
  const message = (): string => {
    const key = surfaceKey();
    return key
      ? text('widget.furni.present.spaces.message_opened', { product: text(key) })
      : text('widget.furni.present.message_opened', { product: describer()(props.gift.product).title });
  };
  return (
    <div class={styles['product']}>
      <GiftPicture {...props} />
      <p class={styles['place']}>{message()}</p>
    </div>
  );
};

export const OpenedGiftPanel = (props: OpenedGiftPanelProps) => {
  loadPanelArt('opened-gift');
  const text = useWindowTexts();
  const className = createMemo(() => props.building.loadClassName(props.gift.product));
  onSettled(() => {
    const { furnitureId, isInRoom, product } = props.gift;
    if (isInRoom) props.selection.selectHolder({ kind: product.kind, id: furnitureId });
  });
  return (
    <Panel
      title={
        props.gift.senderName
          ? text('widget.furni.present.window.title_from', { name: props.gift.senderName })
          : text('widget.furni.present.window.title')
      }
      rules={GIFT_RULES}
      onClose={props.onClose}
    >
      <div class={styles['gift']}>
        <Loading fallback="…">
          <GiftProduct gift={props.gift} building={props.building} className={className()} />
          <GiftCommands {...props} isPlaceable={!SURFACES.has(className())} />
        </Loading>
      </div>
    </Panel>
  );
};
