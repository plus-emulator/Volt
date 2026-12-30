import type { PetPackageContent } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { ContentsControls } from '../contents-controls.ts';
import { describePetNameRefusal } from '../describe-pet-name-refusal.ts';
import { BannerChoice, BannerHeader } from '../banner-window/banner-window.tsx';
import { Panel } from '../panel/panel.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './pet-package-panel.module.css';

const LONGEST_NAME = 16;

interface PetPackagePanelProps {
  readonly petPackage: PetPackageContent;
  readonly controls: ContentsControls;
}

export const PetPackagePanel = (props: PetPackagePanelProps) => {
  const [name, setName] = createSignal('');
  const [isNameMissing, setNameMissing] = createSignal(false);
  const { close } = props.controls.contents;
  const unpack = (): void => {
    const chosen = name().trim();
    setNameMissing(chosen === '');
    if (chosen) props.controls.unpackPet(props.petPackage.furnitureId, chosen);
  };
  return (
    <Panel title="Name your pet" frame="light" rules={{ place: 'center', isKeptInside: true }} onClose={close}>
      <div class={styles['package']}>
        <BannerHeader title="Pet package" text="Give a name to the pet inside." />
        <div class={styles['naming']}>
          <TextField type="text" label="Name of your pet" text={name()} longestText={LONGEST_NAME} onInput={setName} />
          <ArtIcon name="name-pen" title="" />
        </div>
        <Show when={isNameMissing() || props.petPackage.refusal}>
          <p class={styles['refusal']}>
            {props.petPackage.refusal ? describePetNameRefusal(props.petPackage.refusal) : 'Your pet needs a name.'}
          </p>
        </Show>
        <BannerChoice consent="Choose this name" onCancel={close} onConsent={unpack} />
      </div>
    </Panel>
  );
};
