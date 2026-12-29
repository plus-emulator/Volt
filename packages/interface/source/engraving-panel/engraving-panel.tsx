import { readEngraving } from '@volt/world';
import { For, Loading, Show } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { Well } from '../well/well.tsx';
import styles from './engraving-panel.module.css';

export const EngravingPanel = (props: LivePanelProps) => {
  const furniture = followFurniture(props);
  return (
    <Panel title="Friends for ever" onClose={props.onClose}>
      <PanelBody>
        <Show when={readEngraving(furniture())}>
          {(engraving) => (
            <>
              <Well>
                <div class={styles['friends']}>
                  <For each={engraving().friends}>
                    {({ figure, name }) => (
                      <div class={styles['friend']}>
                        <Loading>
                          <FigureImage
                            avatar={{ kind: 'player', figure }}
                            loadFigureImage={props.controls.view.loadFigureImage}
                          />
                        </Loading>
                        <b>{name}</b>
                      </div>
                    )}
                  </For>
                </div>
              </Well>
              <p class={styles['date']}>{engraving().date}</p>
            </>
          )}
        </Show>
      </PanelBody>
    </Panel>
  );
};
