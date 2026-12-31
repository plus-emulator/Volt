import { loadPanelArt } from '../panel-art.ts';
import styles from './etched-field.module.css';

export const useEtchedField = () => {
  loadPanelArt('etched-field');
  return styles['etched'];
};
