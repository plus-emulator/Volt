import type { PetPackageContent } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { describePetNameRefusal } from '../describe-pet-name-refusal.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { BannerPackage } from './banner-package.tsx';
import type { PackageForm } from './package-form.ts';
import { PicturedPackage } from './pictured-package.tsx';

const BANNER_RULES: WindowRules = { place: 'center', isKeptInside: true };
const PICTURED_RULES: WindowRules = { size: [280, 160], place: 'center', margins: [25, 6, 7] };

interface PetPackagePanelProps {
  readonly petPackage: PetPackageContent;
  readonly controls: Pick<HotelControls, 'contents' | 'locateImage'>;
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
    if (chosen) props.controls.contents.commands.unpackPet(props.petPackage.furnitureId, chosen);
    else setRefusal(text('catalog.alert.petname.short'));
  };
  const form = (): PackageForm => ({ name: name(), onInput: setName, onUnpack: unpack, onCancel: close });
  return (
    <Panel
      title={text('widgets.petpackage.name.title')}
      frame={props.petPackage.figure ? 'blue' : 'light'}
      rules={props.petPackage.figure ? PICTURED_RULES : BANNER_RULES}
      onClose={close}
    >
      <Show
        when={props.petPackage.figure}
        fallback={<BannerPackage {...form()} locateImage={props.controls.locateImage} />}
      >
        {(figure) => <PicturedPackage {...form()} figure={figure()} />}
      </Show>
      <Show when={refusal()}>
        {(reason) => (
          <PlainAlert
            title={text('widgets.petpackage.alert.petname.title')}
            text={reason()}
            onClose={() => setRefusal(undefined)}
          />
        )}
      </Show>
    </Panel>
  );
};
