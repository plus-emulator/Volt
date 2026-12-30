import type { BredSeed } from '@volt/world';
import { createMemo, For, onSettled, Show } from 'solid-js';
import { describePlantRarity } from '../describe-plant-rarity.ts';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import styles from './breeding-result.module.css';

interface BreedingResultProps {
  readonly seeds: readonly BredSeed[];
  readonly controls: RoomControls;
}

const describeLuck = (isLucky: boolean, ownerName: string): readonly [string, string] =>
  isLucky
    ? ['Oh joy! The plants generated these seeds.', 'The seeds are in your inventory.']
    : [
        `The beauty of nature! The plants have bred, ${ownerName} was lucky to get this seed. Maybe next time you'll get a seed too.`,
        "Don't worry, you can breed this plant again after you've treated it with the re-breeding potion!",
      ];

const RESULT_RULES: WindowRules = { size: [275, 'auto'], place: 'center', margins: [36, 3, 0] };

export const BreedingResult = (props: BreedingResultProps) => {
  const { building, companions, player } = props.controls;
  const describer = createMemo(() => building.loadDescriber());
  const furniture = followSource(building.inventory, ({ furniture: owned }) => owned);
  const isOwn = (seed: BredSeed): boolean => seed.ownerId === player.details?.id;
  const luck = () => describeLuck(props.seeds.some(isOwn), props.seeds[0]?.ownerName ?? '');
  const close = (): void => companions.companions.forgetBredSeeds();
  const place = (seed: BredSeed): void => {
    const owned = furniture()?.get(seed.furnitureId);
    if (!owned) return;
    building.carryFromInventory(owned);
    close();
  };
  onSettled(() => building.requestInventory());
  return (
    <Panel title="Breeding result" rules={RESULT_RULES} onClose={close}>
      <div class={styles['result']}>
        <p>{luck()[0]}</p>
        <p class={styles['info']}>{luck()[1]}</p>
        <div class={styles['seeds']}>
          <For each={props.seeds} keyed={({ furnitureId }) => furnitureId}>
            {(seed) => (
              <figure class={styles['seed']}>
                <strong>{describer()({ kind: 'floor', typeId: seed().typeId }).title}</strong>
                <img src={describer()({ kind: 'floor', typeId: seed().typeId }).iconUrl} alt="" />
                <figcaption>
                  Rarity Level {seed().rarity}: {describePlantRarity(seed().rarity)}
                  <br />
                  Owner: {seed().ownerName}
                </figcaption>
                <Show when={seed().hasMutation}>
                  <em>You got a mutation!</em>
                </Show>
                <Show when={isOwn(seed()) && furniture()?.has(seed().furnitureId)}>
                  <PushButton isMainAction onPress={() => place(seed())}>
                    Place in room
                  </PushButton>
                </Show>
              </figure>
            )}
          </For>
        </div>
        <PushButton onPress={close}>Close</PushButton>
      </div>
    </Panel>
  );
};
