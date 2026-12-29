import { findPlayerAvatar, type OwnedEffect, type Player, type Room } from '@volt/world';
import { createMemo, createSignal, For, Show } from 'solid-js';
import type { EffectControls } from '../effect-controls.ts';
import { followSource } from '../follow-source.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { Well } from '../well/well.tsx';
import { ChosenEffect } from './chosen-effect.tsx';
import styles from './effect-chooser.module.css';

interface EffectChooserProps {
  readonly controls: EffectControls;
  readonly player: Player;
  readonly room: Room;
}

const countEffect = ({ endsAt, unusedCount }: OwnedEffect): number => unusedCount + (endsAt === undefined ? 0 : 1);

export const EffectChooser = (props: EffectChooserProps) => {
  const { commands, effects, loadTitles, locateIcon } = props.controls;
  const ownedById = followSource(effects, (source) => source.ownedById);
  const wornId = followSource(
    props.room,
    ({ avatars }) => findPlayerAvatar(avatars, props.player.details?.id ?? 0)?.effectNumber,
  );
  const titles = createMemo(loadTitles);
  const [chosenId, setChosenId] = createSignal<number>();
  const chosen = () => ownedById().get(chosenId() ?? wornId() ?? 0);
  const nameEffect = (effectId: number): string => titles().get(`fx_${effectId}`) ?? `Effect ${effectId}`;
  return (
    <Show
      when={ownedById().size > 0}
      fallback={<p class={styles['notice']}>You have no effects. The shop sells them.</p>}
    >
      <div class={styles['chooser']}>
        <Well>
          <div class={styles['effects']}>
            <For each={[...ownedById().values()]} keyed={({ id }) => id}>
              {(effect) => (
                <IconCell
                  title={nameEffect(effect().id)}
                  label={nameEffect(effect().id)}
                  iconUrl={locateIcon(effect().id)}
                  isSelected={effect().id === chosen()?.id}
                  onSelect={() => setChosenId(effect().id)}
                >
                  <Show when={countEffect(effect()) > 1}>
                    <span class={styles['count']}>{countEffect(effect())}</span>
                  </Show>
                </IconCell>
              )}
            </For>
          </div>
        </Well>
        <Show when={chosen()}>
          {(effect) => (
            <ChosenEffect
              effect={effect()}
              title={nameEffect(effect().id)}
              isWorn={effect().id === wornId()}
              commands={commands}
            />
          )}
        </Show>
      </div>
    </Show>
  );
};
