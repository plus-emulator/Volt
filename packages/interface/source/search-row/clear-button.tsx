import { ArtButton } from '../art-button/art-button.tsx';
import { loadPanelArt } from '../panel-art.ts';

interface ClearButtonProps {
  readonly onPress: () => void;
}

export const ClearButton = (props: ClearButtonProps) => {
  loadPanelArt('clear-search');
  return <ArtButton icon="clear-search" title="×" label="Clear the search" onPress={props.onPress} />;
};
