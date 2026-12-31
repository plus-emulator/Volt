import type { CataloguePage, OwnGroup } from '@volt/world';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { chooseGroup, FORUM_LAYOUT } from './choose-group.ts';
import { ForumPage } from './forum-page.tsx';
import { OfferBrowser } from './offer-browser.tsx';

export const GROUP_OFFER_LAYOUTS = new Set(['guild_custom_furni', FORUM_LAYOUT]);

interface GroupOfferBrowserProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
}

export const GroupOfferBrowser = (props: GroupOfferBrowserProps) => {
  const canBuyFor = ({ hasForum, isOwner }: OwnGroup): boolean =>
    props.page.layout !== FORUM_LAYOUT || hasForum || isOwner;
  const groupChoice = chooseGroup(props.controls.groups, canBuyFor);
  return props.page.layout === FORUM_LAYOUT ? (
    <ForumPage page={props.page} controls={props.controls} groupChoice={groupChoice} />
  ) : (
    <OfferBrowser page={props.page} controls={props.controls} groupChoice={groupChoice} />
  );
};
