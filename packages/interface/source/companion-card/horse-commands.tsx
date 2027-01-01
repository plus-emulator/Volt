import type { Avatar, PetCondition } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { MenuChoice } from '../avatar-menu/menu-choice.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ShopCommand } from './shop-command.tsx';

interface HorseCommandsProps {
  readonly horse: Avatar;
  readonly condition: PetCondition;
  readonly controls: Pick<HotelControls, 'building' | 'companions' | 'contents' | 'links'>;
  readonly isOwn: boolean;
}

const SADDLE_CLASS = 'horse_saddle1';

export const HorseCommands = (props: HorseCommandsProps) => {
  const { care } = props.controls.companions;
  const readText = useWindowTexts();
  const canRide = () => (props.isOwn || props.condition.canEveryoneRide) && !props.horse.isRidden;
  return (
    <Show
      when={props.condition.hasSaddle}
      fallback={
        <Show when={props.isOwn}>
          <ShopCommand className={SADDLE_CLASS} controls={props.controls}>
            {readText('infostand.button.buy_saddle')}
          </ShopCommand>
        </Show>
      }
    >
      <MenuCommand isDisabled={!canRide()} onPress={() => care.mount(props.horse.accountId)}>
        {readText('infostand.button.mount')}
      </MenuCommand>
      <Show when={props.isOwn}>
        <MenuChoice
          title={readText('infostand.button.toggle_riding_permission')}
          isChecked={props.condition.canEveryoneRide}
          onToggle={() => care.toggleRidingPolicy(props.horse.accountId)}
        />
      </Show>
    </Show>
  );
};
