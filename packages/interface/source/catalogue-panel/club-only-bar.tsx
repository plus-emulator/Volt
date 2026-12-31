import { CLUB_PAGE_LINK } from '../club-controls.ts';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-only-bar.module.css';

interface ClubOnlyBarProps {
  readonly catalogue: CatalogueControls['catalogue'];
}

export const ClubOnlyBar = (props: ClubOnlyBarProps) => {
  const readText = useWindowTexts();
  return (
    <footer class={styles['bar']}>
      <ArtIcon name="club" title="" />
      <span>{readText('catalog.buy.widget.get.vip.to.unlock.this.product')}</span>
      <LookButton look="thick" onPress={() => props.catalogue.wantPage(CLUB_PAGE_LINK)}>
        {readText('catalog.buy.widget.get.vip.button')}
      </LookButton>
    </footer>
  );
};
