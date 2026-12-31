import type { PetPackageContent } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { ContentsControls } from '../contents-controls.ts';
import { describePetNameRefusal } from '../describe-pet-name-refusal.ts';
import { BannerChoice, BannerHeader } from '../banner-window/banner-window.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { PackagePicture } from './package-picture.tsx';
import styles from './pet-package-panel.module.css';

const LONGEST_NAME = 16;
const PACKAGE_PATH = 'client_static/petpackage_box.png';
const PACKAGE_RULES: WindowRules = { place: 'center', isKeptInside: true };

interface PetPackagePanelProps {
  readonly petPackage: PetPackageContent;
  readonly controls: ContentsControls;
}

export const PetPackagePanel = (props: PetPackagePanelProps) => {
  const text = useWindowTexts();
  const [name, setName] = createSignal('');
  const [refusal, setRefusal] = createSignal<string | undefined>(
    () => props.petPackage.refusal && describePetNameRefusal(text, props.petPackage.refusal),
  );
  const { close } = props.controls.contents;
  const unpack = (): void => {
    const chosen = name().trim();
    if (chosen) props.controls.unpackPet(props.petPackage.furnitureId, chosen);
    else setRefusal(text('catalog.alert.petname.short'));
  };
  return (
    <Panel title={text('widgets.petpackage.name.title')} frame="light" rules={PACKAGE_RULES} onClose={close}>
      <div class={styles['package']}>
        <BannerHeader
          picture={<PackagePicture path={props.controls.locateImage(PACKAGE_PATH)} />}
          title={text('petpackage.header.title')}
          text={text('widgets.petpackage.name.select')}
        />
        <div class={styles['naming']}>
          <TextField
            type="text"
            label={text('widgets.petpackage.name.select')}
            hint=""
            text={name()}
            longestText={LONGEST_NAME}
            onInput={setName}
            onEnter={unpack}
          />
          <ArtIcon name="name-pen" title="" />
        </div>
        <BannerChoice consent={text('widgets.petpackage.name.pick')} onCancel={close} onConsent={unpack} />
        <Show when={refusal()}>
          {(reason) => (
            <PlainAlert
              title={text('widgets.petpackage.alert.petname.title')}
              text={reason()}
              onClose={() => setRefusal(undefined)}
            />
          )}
        </Show>
      </div>
    </Panel>
  );
};
