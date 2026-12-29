import { CLUB_PAGE_LINK } from '../club-controls.ts';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './purchase-footer.module.css';

interface ClubOnlyBarProps {
  readonly catalogue: CatalogueControls['catalogue'];
}

export const ClubOnlyBar = (props: ClubOnlyBarProps) => (
  <footer class={styles['purchase']}>
    <span>
      <ArtIcon name="club" title="" /> Only club members can buy this.
    </span>
    <PushButton isMainAction onPress={() => props.catalogue.wantPage(CLUB_PAGE_LINK)}>
      Join the club
    </PushButton>
  </footer>
);
