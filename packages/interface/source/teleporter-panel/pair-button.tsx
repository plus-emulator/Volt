import { createMemo, Loading, Show } from 'solid-js';
import type { SelectedFurniture } from '../building-controls.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createTeleporterFinder } from './create-teleporter-finder.ts';

interface PairButtonProps {
  readonly furniture: SelectedFurniture;
  readonly controls: Pick<HotelControls, 'building' | 'player'>;
}

export const PairButton = (props: PairButtonProps) => {
  const { building, player } = props.controls;
  const readText = useWindowTexts();
  const classifier = createMemo(() => building.loadClassifier());
  const isOwnTeleporter = createTeleporterFinder(player);
  return (
    <Loading>
      <Show when={isOwnTeleporter(classifier(), props.furniture)}>
        <PushButton onPress={() => building.openPairing(props.furniture)}>
          {readText('infostand.button.relink')}
        </PushButton>
      </Show>
    </Loading>
  );
};
