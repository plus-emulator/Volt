import { readEngraving } from '@volt/world';
import { For, Loading, Show } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import styles from './engraving-panel.module.css';

export const EngravingPanel = (props: LivePanelProps) => {
  const furniture = followFurniture(props);
  return (
    <Panel title="Friends for ever" onClose={props.onClose}>
      <Show when={readEngraving(furniture())}>
        {(engraving) => (
          <div class={styles['engraving']}>
            <div class={styles['friends']}>
              <For each={engraving().friends}>
                {({ figure }) => (
                  <Loading>
                    <FigureImage
                      avatar={{ kind: 'player', figure }}
                      loadFigureImage={props.controls.view.loadFigureImage}
                    />
                  </Loading>
                )}
              </For>
            </div>
            <b>{engraving().date}</b>
            <div class={styles['names']}>
              <For each={engraving().friends}>{({ name }) => <b>{name}</b>}</For>
            </div>
          </div>
        )}
      </Show>
    </Panel>
  );
};
