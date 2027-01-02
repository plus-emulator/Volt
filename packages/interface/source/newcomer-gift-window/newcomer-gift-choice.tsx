import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './newcomer-gift-window.module.css';

interface NewcomerGiftChoiceProps {
  readonly title: string;
  readonly picture: string;
  readonly onTake: () => void;
}

export const NewcomerGiftChoice = (props: NewcomerGiftChoiceProps) => {
  const readText = useWindowTexts();
  return (
    <article class={styles['gift']}>
      <span class={styles['picture']}>
        <img src={props.picture} alt="" />
      </span>
      <h3 class={styles['title']}>{props.title}</h3>
      <PushButton onPress={props.onTake}>{readText('nux.gift.selection.button.get')}</PushButton>
    </article>
  );
};
