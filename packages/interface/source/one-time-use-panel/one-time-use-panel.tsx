import { createMemo, Loading, Show } from 'solid-js';
import { BannerChoice, BannerHeader } from '../banner-window/banner-window.tsx';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { QuestionPanel } from '../question-panel/question-panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './one-time-use-panel.module.css';

export const OneTimeUsePanel = (props: LivePanelProps) => {
  const text = useWindowTexts();
  const furniture = followFurniture(props);
  const describer = createMemo(() => props.controls.building.loadDescriber());
  const wearer = followSource(props.controls.player, ({ details }) => details);
  const traits = createMemo(() => props.controls.building.loadTraits());
  const product = () => ({ kind: 'floor' as const, typeId: furniture().typeId });
  const description = () => describer()(product());
  const consume = (): void => {
    props.controls.contents.consumeFurniture(props.furnitureId);
    props.onClose();
  };
  return (
    <Loading>
      <Show
        when={traits()(product(), 'clothes')}
        fallback={
          <Panel title={text('effectbox.name.title')} frame="light" onClose={props.onClose}>
            <div class={styles['effect']}>
              <BannerHeader title={text('effectbox.header.title')} text={text('effectbox.header.description')} />
              <BannerChoice consent={text('generic.ok')} onCancel={props.onClose} onConsent={consume} />
            </div>
          </Panel>
        }
      >
        <QuestionPanel
          title={text('useproduct.widget.title.bind_clothing')}
          look="product"
          picture={
            <Loading>
              <FigureImage avatar={{ kind: 'player', figure: wearer()?.figure ?? '' }} />
            </Loading>
          }
          warning={text('useproduct.widget.info.bind_clothing')}
          refusal={text('useproduct.widget.cancel')}
          consent={text('useproduct.widget.bind_clothing')}
          onRefuse={props.onClose}
          onConsent={consume}
        >
          <Loading>{text('useproduct.widget.text.bind_clothing', { productName: description().title })}</Loading>
        </QuestionPanel>
      </Show>
    </Loading>
  );
};
