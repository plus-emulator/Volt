import { isRoomOwner, type PlantCondition } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { MenuCommand } from '../menu-frame/menu-command.tsx';
import { MenuChoice } from '../menu-frame/menu-choice.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ShopCommand } from './shop-command.tsx';

interface PlantCommandsProps {
  readonly petId: number;
  readonly plant: PlantCondition;
  readonly controls: Pick<HotelControls, 'building' | 'companions' | 'contents' | 'links' | 'room'>;
  readonly onBreed: () => void;
  readonly onCompost: () => void;
}

const REVIVAL_CLASS = 'mnstr_revival';

export const PlantCommands = (props: PlantCommandsProps) => {
  const { care } = props.controls.companions;
  const readText = useWindowTexts();
  const canCompost = followSource(props.controls.room, isRoomOwner);
  return (
    <>
      <Show when={props.plant.canBreed && !props.plant.canRevive}>
        <MenuCommand onPress={props.onBreed}>{readText('infostand.button.breed')}</MenuCommand>
        <MenuChoice
          title={readText('infostand.button.toggle_breeding_permission')}
          isChecked={props.plant.hasBreedingPermission}
          onToggle={() => care.toggleBreedingPermission(props.petId)}
        />
        <MenuCommand onPress={() => care.harvest(props.petId)}>{readText('infostand.button.harvest')}</MenuCommand>
      </Show>
      <Show when={props.plant.canRevive}>
        <ShopCommand className={REVIVAL_CLASS} controls={props.controls}>
          {readText('infostand.button.revive')}
        </ShopCommand>
        <Show when={canCompost()}>
          <MenuCommand onPress={props.onCompost}>{readText('infostand.button.compost')}</MenuCommand>
        </Show>
      </Show>
    </>
  );
};
