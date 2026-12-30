import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { createCreation } from './create-creation.ts';
import styles from './room-creator.module.css';

interface CreatorFooterProps {
  readonly creation: Pick<ReturnType<typeof createCreation>, 'canStart' | 'notice'>;
  readonly canCreate: boolean;
  readonly onCreate: () => void;
  readonly onCancel: () => void;
}

export const CreatorFooter = (props: CreatorFooterProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <output class={styles['notice']}>{props.creation.notice()}</output>
      <div class={styles['buttons']}>
        <PushButton isMainAction isDisabled={!props.creation.canStart() || !props.canCreate} onPress={props.onCreate}>
          {readText('navigator.createroom.create')}
        </PushButton>
        <PushButton onPress={props.onCancel}>{readText('generic.cancel')}</PushButton>
      </div>
    </>
  );
};
