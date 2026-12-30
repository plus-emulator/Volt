import type { PetPackageContent } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import type { ContentsControls } from '../contents-controls.ts';
import { describePetNameRefusal } from '../describe-pet-name-refusal.ts';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';

const LONGEST_NAME = 16;

interface PetPackagePanelProps {
  readonly petPackage: PetPackageContent;
  readonly controls: ContentsControls;
}

export const PetPackagePanel = (props: PetPackagePanelProps) => {
  const [name, setName] = createSignal('');
  const unpack = (): void => props.controls.unpackPet(props.petPackage.furnitureId, name().trim());
  return (
    <Panel
      title="Name your pet"
      frame="light"
      rules={{ place: 'center', isKeptInside: true }}
      onClose={props.controls.contents.close}
    >
      <PanelBody>
        <p>A pet waits inside. It comes out when you give it a name.</p>
        <TextField type="text" label="Name of your pet" text={name()} longestText={LONGEST_NAME} onInput={setName} />
        <Show when={props.petPackage.refusal}>{(refusal) => <p>{describePetNameRefusal(refusal())}</p>}</Show>
        <ButtonRow>
          <PushButton isMainAction isDisabled={name().trim() === ''} onPress={unpack}>
            Open the box
          </PushButton>
        </ButtonRow>
      </PanelBody>
    </Panel>
  );
};
