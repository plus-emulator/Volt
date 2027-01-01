import type { PlantCondition } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { MenuChoice } from '../avatar-menu/menu-choice.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ShopCommand } from './shop-command.tsx';

interface PlantCommandsProps {
  readonly petId: number;
  readonly plant: PlantCondition;
  readonly controls: Pick<HotelControls, 'building' | 'companions' | 'contents' | 'links'>;
  readonly onBreed: () => void;
}

const REVIVAL_CLASS = 'mnstr_revival';

export const PlantCommands = (props: PlantCommandsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <Show when={props.plant.canBreed && !props.plant.canRevive}>
        <MenuCommand onPress={props.onBreed}>{readText('infostand.button.breed')}</MenuCommand>
        <MenuChoice
          title={readText('infostand.button.toggle_breeding_permission')}
          isChecked={props.plant.hasBreedingPermission}
          onToggle={() => props.controls.companions.care.toggleBreedingPermission(props.petId)}
        />
      </Show>
      <Show when={props.plant.canRevive}>
        <ShopCommand className={REVIVAL_CLASS} controls={props.controls}>
          {readText('infostand.button.revive')}
        </ShopCommand>
      </Show>
    </>
  );
};
