import type { BredSeed } from '@volt/world';
import { createMemo, For, onSettled, Show } from 'solid-js';
import windowStyles from '../breeding-window/breeding-window.module.css';
import { followOwnedFurniture } from '../follow-owned-furniture.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { BredSeedCard } from './bred-seed-card.tsx';
import styles from './breeding-result.module.css';

interface BreedingResultProps {
  readonly seeds: readonly BredSeed[];
  readonly controls: Pick<HotelControls, 'building' | 'companions' | 'player'>;
}

const RESULT_RULES: WindowRules = { size: [275, 'auto'], place: 'center', margins: [36, 3, 0] };

export const BreedingResult = (props: BreedingResultProps) => {
  const { building, companions, player } = props.controls;
  loadPanelArt('companions');
  const readText = useWindowTexts();
  const describer = createMemo(() => building.loadDescriber());
  const furniture = followOwnedFurniture(building.inventory);
  const isOwn = (seed: BredSeed): boolean => seed.ownerId === player.details?.id;
  const isLucky = () => props.seeds.some(isOwn);
  const close = (): void => companions.care.forgetBredSeeds();
  const place = (seed: BredSeed): void => {
    const owned = furniture()?.get(seed.furnitureId);
    if (!owned) return;
    building.carryFromInventory(owned);
    close();
  };
  onSettled(() => {
    if (!building.inventory.furniture) building.requestInventory();
  });
  return (
    <Panel title={readText('breedpetsresult.widget.title')} rules={RESULT_RULES} onClose={close}>
      <div class={[windowStyles['window'], styles['result']]}>
        <p>
          {isLucky()
            ? readText('breedpetsresult.widget.text')
            : readText('breedpetsresult.widget.text.sorry', { user: props.seeds[0]?.ownerName ?? '' })}
        </p>
        <p class={windowStyles['info']}>
          {readText(isLucky() ? 'breedpetsresult.widget.info' : 'breedpetsresult.widget.info.sorry')}
        </p>
        <div class={styles['seeds']}>
          <For each={props.seeds} keyed={({ furnitureId }) => furnitureId}>
            {(seed) => (
              <BredSeedCard
                seed={seed()}
                describe={describer()}
                loadPainter={building.loadFurniturePainter}
                canPlace={isOwn(seed()) && furniture()?.has(seed().furnitureId) === true}
                onPlace={() => place(seed())}
              />
            )}
          </For>
        </div>
        <Show when={!isLucky()}>
          <PushButton onPress={close}>{readText('breedpetsresult.widget.close')}</PushButton>
        </Show>
      </div>
    </Panel>
  );
};
