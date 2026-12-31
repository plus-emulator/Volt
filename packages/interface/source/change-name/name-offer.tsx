import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './change-name.module.css';

interface NameOfferProps {
  readonly name: string;
  readonly onChange: () => void;
  readonly onKeep: () => void;
}

export const NameOffer = (props: NameOfferProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['offer']}>
      <p>{readText('tutorial.name_change.info.main')}</p>
      <strong>{readText('tutorial.name_change.current', { name: props.name })}</strong>
      <footer class={styles['offers']}>
        <LookButton look="thick" onPress={props.onChange}>
          {readText('tutorial.name_change.change')}
        </LookButton>
        <LookButton look="thick" onPress={props.onKeep}>
          {readText('tutorial.name_change.keep')}
        </LookButton>
      </footer>
    </div>
  );
};
