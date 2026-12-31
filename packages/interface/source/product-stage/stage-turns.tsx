import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import type { TurnStep } from '../product-preview.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './product-stage.module.css';

interface StageTurnsProps {
  readonly onTurn: (step: TurnStep) => void;
}

export const StageTurns = (props: StageTurnsProps) => {
  loadPanelArt('turn-button');
  return (
    <div class={styles['turn']}>
      <PushButton label="Turn left" onPress={() => props.onTurn(1)}>
        <ArtIcon name="arrow-left" title="←" />
      </PushButton>
      <PushButton label="Turn right" onPress={() => props.onTurn(-1)}>
        <ArtIcon name="arrow-right" title="→" />
      </PushButton>
    </div>
  );
};
