import { createMemo, Loading, Show } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './carried-item.module.css';

interface CarriedItemProps {
  readonly itemId: number;
  readonly controls: AnnouncementControls;
}

export const CarriedItem = (props: CarriedItemProps) => {
  const readText = useWindowTexts();
  const titles = createMemo(() => props.controls.loadCarriedItemTitles());
  return (
    <Loading>
      <Show when={titles().get(`handitem${props.itemId}`)}>
        {(title) => <p class={styles['carried']}>{readText('infostand.text.handitem', { item: title() })}</p>}
      </Show>
    </Loading>
  );
};
