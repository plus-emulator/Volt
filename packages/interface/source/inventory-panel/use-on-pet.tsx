import { findTreatment, type OwnedFurniture, type Treatment } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface UseOnPetProps {
  readonly furniture: OwnedFurniture;
  readonly building: BuildingControls;
}

const USED_ONLY_WHEN_PLACED: ReadonlySet<Treatment> = new Set(['rebred', 'fertilised']);

export const UseOnPet = (props: UseOnPetProps) => {
  const readText = useWindowTexts();
  const treatment = createMemo(async () => findTreatment(await props.building.loadClassName(props.furniture)));
  const canUse = () => {
    const found = treatment();
    return found !== undefined && !USED_ONLY_WHEN_PLACED.has(found);
  };
  return (
    <Loading>
      <Show when={canUse()}>
        <PushButton onPress={() => props.building.treatPet(props.furniture)}>
          {readText('inventory.furni.use')}
        </PushButton>
      </Show>
    </Loading>
  );
};
