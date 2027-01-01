import type { Player, Room } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { EffectControls } from '../effect-controls.ts';
import { FlatButtons } from '../flat-buttons/flat-buttons.tsx';
import { followSource } from '../follow-source.ts';
import { followWornEffect } from '../follow-worn-effect.ts';
import { IS_TOUCH } from '../is-phone.ts';
import { nameEffect } from '../name-effect.ts';
import { loadPanelArt } from '../panel-art.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { EffectRow } from './effect-row.tsx';
import styles from './effect-rows.module.css';

export interface EffectRowsProps {
  readonly controls: EffectControls;
  readonly player: Player;
  readonly room: Room;
}

const CELL_WIDTH = 156;
const CELL_HEIGHT = IS_TOUCH ? 74 : 52;

export const EffectRows = (props: EffectRowsProps) => {
  const readText = useWindowTexts();
  const { commands, effects, loadTitles, locateIcon } = props.controls;
  loadPanelArt('effects');
  const owned = followSource(effects, (source) => source.ownedById);
  const entries = createMemo(() => [...owned().values()]);
  const wornId = followWornEffect(props.room, props.player);
  const titles = createMemo(loadTitles);
  return (
    <div class={styles['rows']} style={{ '--rows-height': `${entries().length * CELL_HEIGHT}px` }}>
      <Show
        when={entries().length > 0}
        fallback={<p class={styles['notice']}>{readText('widget.memenu.effects.info')}</p>}
      >
        <FlatButtons>
          <VirtualGrid entries={entries()} cellWidth={CELL_WIDTH} cellHeight={CELL_HEIGHT}>
            {(effect) => (
              <EffectRow
                effect={effect()}
                title={nameEffect(titles(), effect().id)}
                iconUrl={locateIcon(effect().id)}
                isWorn={effect().id === wornId()}
                commands={commands}
              />
            )}
          </VirtualGrid>
        </FlatButtons>
      </Show>
    </div>
  );
};
