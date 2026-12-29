import { findPlayerAvatar, type OwnedEffect, type Player, type Room } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { EffectControls } from '../effect-controls.ts';
import { followSource } from '../follow-source.ts';
import { ChosenEffect } from './chosen-effect.tsx';
import styles from './effect-chooser.module.css';
import { EffectList } from './effect-list.tsx';

interface EffectChooserProps {
  readonly controls: EffectControls;
  readonly player: Player;
  readonly room: Room;
}

const listUnused = (owned: ReadonlyMap<number, OwnedEffect>): OwnedEffect[] =>
  [...owned.values()].filter(({ unusedCount }) => unusedCount > 0);

const listActive = (owned: ReadonlyMap<number, OwnedEffect>): OwnedEffect[] =>
  [...owned.values()].filter(({ endsAt }) => endsAt !== undefined);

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
        <EffectList
          title="My effects"
          effects={listUnused(ownedById())}
          chosenId={chosen()?.id}
          countEffect={({ unusedCount }) => unusedCount}
          nameEffect={nameEffect}
          locateIcon={locateIcon}
          onChoose={setChosenId}
        />
        <EffectList
          title="Active"
          effects={listActive(ownedById())}
          chosenId={chosen()?.id}
          countEffect={() => 0}
          nameEffect={nameEffect}
          locateIcon={locateIcon}
          onChoose={setChosenId}
        />
        <Show when={chosen()} fallback={<p class={styles['chosen']}>Choose an effect to see how long it lasts.</p>}>
          {(effect) => (
            <ChosenEffect
              effect={effect()}
              title={nameEffect(effect().id)}
              iconUrl={locateIcon(effect().id)}
              isWorn={effect().id === wornId()}
              commands={commands}
            />
          )}
        </Show>
      </div>
    </Show>
  );
};
