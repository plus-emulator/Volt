import type { CataloguePage } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { FrontPage } from './front-page.tsx';
import { OfferBrowser } from './offer-browser.tsx';
import styles from './page-content.module.css';
import { PetOrder } from './pet-order.tsx';
import { readPlainText } from './read-plain-text.ts';

interface PageContentProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
  readonly onOpenLink: (link: string) => void;
}

const PET_LAYOUT = 'pets';
const FRONT_PAGE_LAYOUTS = new Set(['frontpage', 'frontpage4', 'frontpage_featured']);

export const PageContent = (props: PageContentProps) => {
  const petOffer = () => (props.page.layout === PET_LAYOUT ? props.page.offers[0] : undefined);
  const listTexts = () => props.page.texts.slice(1).map(readPlainText).filter(Boolean);
  return (
    <Switch>
      <Match when={FRONT_PAGE_LAYOUTS.has(props.page.layout)}>
        <FrontPage page={props.page} controls={props.controls} onOpenLink={props.onOpenLink} />
      </Match>
      <Match when={petOffer()} keyed>
        {(offer) => <PetOrder page={props.page} offer={offer} controls={props.controls} />}
      </Match>
      <Match when={props.page.offers.length > 0}>
        <OfferBrowser page={props.page} controls={props.controls} />
      </Match>
      <Match when={true}>
        <article class={styles['article']}>
          <Show when={props.page.images[1]}>
            {(image) => <img src={props.controls.locateImage(`catalogue/${image()}.gif`)} alt="" />}
          </Show>
          <p class={styles['text']}>{listTexts().join('\n\n')}</p>
        </article>
      </Match>
    </Switch>
  );
};
