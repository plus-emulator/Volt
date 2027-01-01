import type { FurnitureReference, OpenedGiftContent } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './recycler-card.module.css';

interface RecyclerCardProps {
  readonly boxTypeId: FurnitureReference['id'];
  readonly date?: string;
  readonly prize?: OpenedGiftContent['product'];
  readonly controls: Pick<HotelControls, 'building' | 'contents' | 'locateImage'>;
  readonly onOpen?: (() => void) | undefined;
  readonly onClose: () => void;
}

const ECOTRON_CLASS = 'ecotron_box';
const CARD_PATHS = {
  ecotronbox: 'Giftcards/ecotronbox_card_bg.png',
  furnimaticbox: 'Giftcards/ecotronbox_card_bg_furnimatic.png',
};
const CARD_RULES: WindowRules = { dragArea: 'window' };

const Card = (props: RecyclerCardProps) => {
  const text = useWindowTexts();
  const { building, contents, locateImage } = props.controls;
  const describer = createMemo(() => building.loadDescriber());
  const finder = createMemo(() => contents.loadFurnitureFinder());
  const box = () => (finder()(ECOTRON_CLASS)?.typeId === props.boxTypeId ? 'ecotronbox' : 'furnimaticbox');
  const prize = () => props.prize && describer()(props.prize);
  return (
    <div class={styles['card']} style={{ '--card': `url("${locateImage(CARD_PATHS[box()])}")` }}>
      <span class={styles['date']}>{props.date}</span>
      <Show when={prize()}>{(shown) => <img class={styles['prize']} src={shown().iconUrl} alt="" />}</Show>
      <p class={styles['message']}>{prize()?.title ?? text(`widget.furni.${box()}.title`)}</p>
      <div class={styles['answers']}>
        <Show when={props.onOpen}>
          {(open) => (
            <LookButton look="plain" isMainAction onPress={() => open()()}>
              {text(`widget.furni.${box()}.open`)}
            </LookButton>
          )}
        </Show>
        <LookButton look="plain" onPress={props.onClose}>
          {text('generic.close')}
        </LookButton>
      </div>
    </div>
  );
};

export const RecyclerCard = (props: RecyclerCardProps) => {
  const text = useWindowTexts();
  return (
    <Panel
      title={text('widget.furni.furnimaticbox.title')}
      art="recycler-card"
      rules={CARD_RULES}
      onClose={props.onClose}
    >
      <Loading>
        <Card {...props} />
      </Loading>
    </Panel>
  );
};
