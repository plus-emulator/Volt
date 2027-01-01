import { type Element as SolidElement, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface RefillButtonProps {
  readonly controls: Pick<HotelControls, 'askForRespects' | 'player'>;
  readonly children?: SolidElement;
}

export const RefillButton = (props: RefillButtonProps) => {
  const readText = useWindowTexts();
  const canRefill = followSource(
    props.controls.player,
    ({ details }) => details !== undefined && details.respectsLeft <= 0 && details.respectRefillsLeft > 0,
  );
  return (
    <Show when={canRefill()}>
      <PushButton onPress={props.controls.askForRespects}>
        {props.children}
        {readText('infostand.button.replenish_respect')}
      </PushButton>
    </Show>
  );
};
