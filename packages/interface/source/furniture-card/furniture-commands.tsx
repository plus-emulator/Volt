import type { FurniturePermissions } from '@volt/world';
import { Show } from 'solid-js';
import type { SelectedFurniture } from '../building-controls.ts';
import { FlatButtons } from '../flat-buttons/flat-buttons.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { LabelStyleButton } from './label-style-button.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { PairButton } from '../teleporter-panel/pair-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface FurnitureCommandsProps {
  readonly furniture: SelectedFurniture;
  readonly permissions: FurniturePermissions;
  readonly controls: Pick<HotelControls, 'building' | 'contributions' | 'player' | 'wired' | 'wiredRoom'>;
  readonly onSaveBillboard: (() => void) | undefined;
}

export const FurnitureCommands = (props: FurnitureCommandsProps) => {
  const readText = useWindowTexts();
  const { building, contributions } = props.controls;
  const canUse = () => props.permissions.canUse || building.hasPurposeForPlayer(props.furniture);
  const canPickUp = () => props.permissions.canCollect || props.permissions.canSendBack;
  return (
    <FlatButtons>
      <Show when={props.permissions.canMove}>
        <PushButton onPress={() => building.carryFromRoom(props.furniture)}>
          {readText('infostand.button.move')}
        </PushButton>
        <Show when={props.furniture.kind === 'floor'}>
          <PushButton onPress={() => building.turn(props.furniture)}>{readText('infostand.button.rotate')}</PushButton>
        </Show>
      </Show>
      <Show when={canPickUp()}>
        <PushButton onPress={() => building.pickUp(props.furniture)}>
          {readText(props.permissions.canCollect ? 'infostand.button.pickup' : 'infostand.button.eject')}
        </PushButton>
      </Show>
      <Show when={props.onSaveBillboard}>
        {(save) => <PushButton onPress={() => save()()}>{readText('infostand.button.savebranding')}</PushButton>}
      </Show>
      <Show when={canUse()}>
        <PushButton onPress={() => building.use(props.furniture)}>
          {readText(building.isRecolorable(props.furniture) ? 'infostand.button.recolor' : 'infostand.button.use')}
        </PushButton>
      </Show>
      <PairButton furniture={props.furniture} controls={props.controls} />
      <TargetButtons buttons={contributions.buttons.furniture} target={props.furniture} />
      <LabelStyleButton furniture={props.furniture} controls={props.controls} />
    </FlatButtons>
  );
};
