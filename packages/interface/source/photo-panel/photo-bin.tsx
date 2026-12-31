import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './photo-bin.module.css';

export const PhotoBin = (props: { readonly onRemove: () => void }) => {
  const readText = useWindowTexts();
  const [isAsking, setIsAsking] = createSignal(false);
  const title = () => readText('inventory.remove.external_image_wallitem_delete');
  return (
    <>
      <span class={styles['bin']}>
        <PushButton label={title()} onPress={() => setIsAsking(true)}>
          <ArtIcon name="photo-bin" title="" />
        </PushButton>
      </span>
      <Show when={isAsking()}>
        <ConfirmationCard
          question={readText('inventory.remove.external_image_wallitem_header')}
          consequence={readText('inventory.remove.external_image_wallitem_body')}
          confirmTitle={title()}
          onConfirm={props.onRemove}
          onClose={() => setIsAsking(false)}
        />
      </Show>
    </>
  );
};
