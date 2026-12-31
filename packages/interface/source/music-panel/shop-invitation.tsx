import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './music-panel.module.css';

export const ShopInvitation = (props: { readonly onOpenShop: () => void }) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['notice']}>
      <strong>{readText('playlist.editor.text.get.more.music')}</strong>
      <span>{readText('playlist.editor.text.you.have.no.songdisks.available')}</span>
      <span>{readText('playlist.editor.text.you.can.buy.some.from.the.catalogue')}</span>
      <LookButton look="thick" onPress={props.onOpenShop}>
        {readText('playlist.editor.button.open.catalogue')}
      </LookButton>
    </div>
  );
};
