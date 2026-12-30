import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './forum-banner.module.css';

export const SettingsButton = (props: { readonly onPress: () => void }) => {
  const readText = useWindowTexts();
  return (
    <button class={styles['settings']} type="button" onClick={() => props.onPress()}>
      <ArtIcon name="settings" title="" />
      {readText('groupforum.view.settings.header')}
    </button>
  );
};
