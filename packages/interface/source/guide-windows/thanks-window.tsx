import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './guide-windows.module.css';
import { LargeChoice } from './large-choice.tsx';

export const ThanksWindow = (props: { readonly onClose: () => void }) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['thanks']}>
      <h3 class={styles['subheading']}>{readText('guide.help.request.user.thanks.info.title')}</h3>
      <p>{readText('guide.help.request.user.thanks.info.desc')}</p>
      <div class={styles['question']}>
        <ArtIcon name="guide-rating" title="" />
        <LargeChoice onPress={props.onClose}>{readText('guide.help.request.user.thanks.close.button')}</LargeChoice>
      </div>
    </div>
  );
};
