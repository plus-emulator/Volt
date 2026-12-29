import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './forums-panel.module.css';

export const SettingsButton = (props: { readonly onPress: () => void }) => (
  <button class={styles['settings']} type="button" onClick={() => props.onPress()}>
    <ArtIcon name="settings" title="" />
    Settings
  </button>
);
