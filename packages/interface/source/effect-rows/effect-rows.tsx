import { findPlayerAvatar, type Player, type Room } from '@volt/world';
import { createMemo, For } from 'solid-js';
import type { EffectControls } from '../effect-controls.ts';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { EffectRow } from './effect-row.tsx';
import styles from './effect-rows.module.css';

export interface EffectRowsProps {
  readonly controls: EffectControls;
  readonly player: Player;
  readonly room: Room;
}

export const EffectRows = (props: EffectRowsProps) => {
  const readText = useWindowTexts();
  const { commands, effects, loadTitles, locateIcon } = props.controls;
  loadPanelArt('effects');
  const owned = followSource(effects, (source) => source.ownedById);
  const wornId = followSource(
    props.room,
    ({ avatars }) => findPlayerAvatar(avatars, props.player.details?.id ?? 0)?.effectNumber,
  );
  const titles = createMemo(loadTitles);
  return (
    <div class={styles['rows']}>
      <For
        each={[...owned().values()]}
        keyed={({ id }) => id}
        fallback={<p class={styles['notice']}>{readText('widget.memenu.effects.info')}</p>}
      >
        {(effect) => (
          <EffectRow
            effect={effect()}
            title={titles().get(`fx_${effect().id}`) ?? `Effect ${effect().id}`}
            iconUrl={locateIcon(effect().id)}
            isWorn={effect().id === wornId()}
            commands={commands}
          />
        )}
      </For>
    </div>
  );
};
