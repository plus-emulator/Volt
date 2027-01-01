import { Loading } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { LONGEST_PET_NAME, type PackageForm } from './package-form.ts';
import styles from './pictured-package.module.css';

export const PicturedPackage = (props: PackageForm & { readonly figure: string }) => {
  const text = useWindowTexts();
  return (
    <div class={styles['package']}>
      <span class={styles['pet']}>
        <Loading>
          <FigureImage avatar={{ kind: 'pet', figure: props.figure }} />
        </Loading>
      </span>
      <div class={styles['naming']}>
        <p>{text('widgets.petpackage.name.select')}</p>
        <TextField
          type="text"
          label={text('widgets.petpackage.name.select')}
          hint=""
          text={props.name}
          longestText={LONGEST_PET_NAME}
          onInput={props.onInput}
          onEnter={props.onUnpack}
        />
      </div>
      <div class={styles['choice']}>
        <LinkButton onPress={props.onCancel}>{text('generic.cancel')}</LinkButton>
        <LookButton look="thick" onPress={props.onUnpack}>
          {text('widgets.petpackage.name.pick')}
        </LookButton>
      </div>
    </div>
  );
};
