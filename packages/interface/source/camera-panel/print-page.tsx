import type { CameraPhoto } from '@volt/world';
import { ButtonRow } from '../button-row/button-row.tsx';
import type { CameraControls } from '../camera-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './camera-panel.module.css';
import { PrintOffers } from './print-offers.tsx';

interface PrintPageProps {
  readonly print: CameraPhoto;
  readonly controls: CameraControls;
}

export const PrintPage = (props: PrintPageProps) => (
  <div class={styles['page']}>
    <div class={styles['columns']}>
      <img class={styles['print']} src={props.print.path} alt="Your finished print" />
      <div class={styles['tools']}>
        <PrintOffers print={props.print} controls={props.controls} />
        <p>The hotel may remove a photo that breaks its rules. You do not get your money back.</p>
      </div>
    </div>
    <ButtonRow>
      <PushButton onPress={props.controls.camera.putPrintAway}>Back</PushButton>
    </ButtonRow>
  </div>
);
