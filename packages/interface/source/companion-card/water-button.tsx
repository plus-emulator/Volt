import type { PlantCondition } from '@volt/world';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { useWindowTexts } from '../window-texts.tsx';

const WATERED_SHARE = 0.98;

export const isThirsty = ({ longestSecondsToLive, secondsToLive }: PlantCondition): boolean =>
  secondsToLive > 0 && secondsToLive < longestSecondsToLive * WATERED_SHARE;

interface WaterButtonProps {
  readonly petId: number;
  readonly plant: PlantCondition;
  readonly onWater: (petId: number) => void;
}

export const WaterButton = (props: WaterButtonProps) => {
  const readText = useWindowTexts();
  return (
    <MenuCommand isDisabled={!isThirsty(props.plant)} onPress={() => props.onWater(props.petId)}>
      {readText('infostand.button.pettreat')}
    </MenuCommand>
  );
};
