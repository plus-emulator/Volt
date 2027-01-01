import { ArtIcon } from '../art-icon/art-icon.tsx';
import { BannerChoice, BannerHeader } from '../banner-window/banner-window.tsx';
import type { ContentsControls } from '../contents-controls.ts';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { LONGEST_PET_NAME, type PackageForm } from './package-form.ts';
import { PackagePicture } from './package-picture.tsx';
import styles from './pet-package-panel.module.css';

const PACKAGE_PATH = 'client_static/petpackage_box.png';

export const BannerPackage = (props: PackageForm & Pick<ContentsControls, 'locateImage'>) => {
  const text = useWindowTexts();
  return (
    <div class={styles['package']}>
      <BannerHeader
        picture={<PackagePicture path={props.locateImage(PACKAGE_PATH)} />}
        title={text('petpackage.header.title')}
        text={text('widgets.petpackage.name.select')}
      />
      <div class={styles['naming']}>
        <TextField
          type="text"
          label={text('widgets.petpackage.name.select')}
          hint=""
          text={props.name}
          longestText={LONGEST_PET_NAME}
          onInput={props.onInput}
          onEnter={props.onUnpack}
        />
        <ArtIcon name="name-pen" title="" />
      </div>
      <BannerChoice
        consent={text('widgets.petpackage.name.pick')}
        onCancel={props.onCancel}
        onConsent={props.onUnpack}
      />
    </div>
  );
};
