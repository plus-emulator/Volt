import type { OwnedCompanion } from '@volt/world';
import { createMemo } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { StackDetails } from './stack-details.tsx';

interface CompanionDetailsProps {
  readonly companion: OwnedCompanion;
  readonly controls: CompanionControls;
  readonly openPreview: ProductPreviewOpener;
  readonly canPlace: boolean;
  readonly onPlace: () => void;
}

export const CompanionDetails = (props: CompanionDetailsProps) => {
  const petNames = createMemo(() => props.controls.loadPetNames());
  const describe = ({ figure, kind, level, motto }: OwnedCompanion): string =>
    kind === 'pet' ? `${petNames().nameFigure(figure)}, level ${level}` : motto;
  return (
    <StackDetails
      title={props.companion.name}
      text={describe(props.companion)}
      product={{ kind: props.companion.kind, typeId: 0, variant: props.companion.figure }}
      openPreview={props.openPreview}
    >
      <PushButton isMainAction isDisabled={!props.canPlace} onPress={props.onPlace}>
        Place in room
      </PushButton>
    </StackDetails>
  );
};
