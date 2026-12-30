import { createMemo, Loading, Show } from 'solid-js';
import { BannerChoice, BannerHeader } from '../banner-window/banner-window.tsx';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { QuestionPanel } from '../question-panel/question-panel.tsx';
import styles from './one-time-use-panel.module.css';

export const OneTimeUsePanel = (props: LivePanelProps) => {
  const furniture = followFurniture(props);
  const describer = createMemo(() => props.controls.building.loadDescriber());
  const wearer = followSource(props.controls.player, ({ details }) => details);
  const description = () => describer()({ kind: 'floor', typeId: furniture().typeId });
  const consume = (): void => {
    props.controls.contents.consumeFurniture(props.furnitureId);
    props.onClose();
  };
  return (
    <Show
      when={props.controls.contents.isGarmentBox(props.furnitureId)}
      fallback={
        <Panel title="Effect box" frame="light" onClose={props.onClose}>
          <div class={styles['effect']}>
            <Loading fallback={<BannerHeader title="Effect box" text="" />}>
              <BannerHeader
                title={description().title}
                text="Open the box to wear its effect. The box is gone after that."
              />
            </Loading>
            <BannerChoice consent="OK" onCancel={props.onClose} onConsent={consume} />
          </div>
        </Panel>
      }
    >
      <QuestionPanel
        title="Use it once"
        look="product"
        picture={
          <Loading>
            <FigureImage avatar={{ kind: 'player', figure: wearer()?.figure ?? '' }} />
          </Loading>
        }
        warning="You can use it only once."
        refusal="Cancel"
        consent="Use it"
        onRefuse={props.onClose}
        onConsent={consume}
      >
        Use <Loading fallback="this">{description().title}</Loading>? It leaves the room and you keep what is inside.
      </QuestionPanel>
    </Show>
  );
};
