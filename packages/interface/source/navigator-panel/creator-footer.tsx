import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-creator.module.css';

interface CreatorFooterProps {
  readonly onCreate: () => void;
  readonly onCancel: () => void;
}

export const CreatorFooter = (props: CreatorFooterProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['buttons']}>
      <LookButton look="plain" isMainAction onPress={props.onCreate}>
        {readText('navigator.createroom.create')}
      </LookButton>
      <LookButton look="plain" onPress={props.onCancel}>
        {readText('generic.cancel')}
      </LookButton>
    </div>
  );
};
