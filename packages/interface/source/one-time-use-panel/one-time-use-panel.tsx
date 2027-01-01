import { createMemo, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { BannerChoice, BannerHeader } from '../banner-window/banner-window.tsx';
import { followFurniture } from '../follow-furniture.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ClothesQuestion } from './clothes-question.tsx';
import styles from './one-time-use-panel.module.css';

export const OneTimeUsePanel = (props: FurniturePanelProps<'building' | 'contents' | 'room'>) => {
  loadPanelArt('alert');
  const text = useWindowTexts();
  const furniture = followFurniture(props);
  const typeId = createMemo(() => furniture().typeId);
  const traits = createMemo(() => props.controls.building.loadTraits());
  const consume = (): void => {
    props.controls.contents.consumeFurniture(props.furnitureId);
    props.onClose();
  };
  return (
    <Loading>
      <Show
        when={traits()({ kind: 'floor', typeId: typeId() }, 'clothes')}
        fallback={
          <Panel title={text('effectbox.name.title')} frame="light" rules={{ place: 'center' }} onClose={props.onClose}>
            <div class={styles['effect']}>
              <BannerHeader
                picture={<ArtIcon name="alert-frank" title="" />}
                title={text('effectbox.header.title')}
                text={text('effectbox.header.description')}
              />
              <BannerChoice consent={text('generic.ok')} onCancel={props.onClose} onConsent={consume} />
            </div>
          </Panel>
        }
      >
        <ClothesQuestion typeId={typeId()} controls={props.controls} onRefuse={props.onClose} onConsent={consume} />
      </Show>
    </Loading>
  );
};
