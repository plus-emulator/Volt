import type { CataloguePage } from '@volt/world';
import { Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { PageText } from '../catalogue-panel/page-text.tsx';
import { followSource } from '../follow-source.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './builders-club-front-page.module.css';

interface BuildersClubFrontPageProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
}

const MEMBERSHIP_PAGE_LINK = 'builders_club_membership';
const WAREHOUSE_LINK = 'catalog/warehouse';

export const BuildersClubFrontPage = (props: BuildersClubFrontPageProps) => {
  const readText = useWindowTexts();
  const { catalogue, club, links } = props.controls;
  const canTry = followSource(club.warehouse, ({ isMember, limit }) => !isMember && limit > 0);
  loadPanelArt('shop');
  return (
    <article class={styles['page']}>
      <div class={styles['description']}>
        <PageText markup={props.page.texts[0]} links={links} />
      </div>
      <Show
        when={canTry()}
        fallback={
          <span class={styles['subscribe']}>
            <LookButton look="thick" onPress={() => catalogue.wantPage(MEMBERSHIP_PAGE_LINK)}>
              {readText('builder.front_page.join')}
            </LookButton>
          </span>
        }
      >
        <span class={styles['try']}>
          <LookButton look="thick" onPress={() => links.follow(WAREHOUSE_LINK)}>
            {readText('builder.front_page.try')}
          </LookButton>
        </span>
      </Show>
    </article>
  );
};
